begin;
create table staff(id uuid primary key references auth.users on delete cascade);
create table cases(
 id uuid primary key default gen_random_uuid(), request_id uuid unique not null,
 kind text not null, email text, answers jsonb not null,
 status text not null default 'new', policy text not null default 'v1',
 revision int not null default 0, created_at timestamptz default now());
create index on cases(email,created_at desc);
create table throttle(bucket text primary key, expires timestamptz not null, hits int not null);
create table events(id bigint generated always as identity primary key, case_id uuid references cases, actor uuid, action text not null, note text, created_at timestamptz default now());
create table outbox(id uuid primary key default gen_random_uuid(), case_id uuid references cases not null, kind text not null, body text, state text default 'queued', provider text unique, attempts int default 0, next_try timestamptz default now(), created_at timestamptz default now());
create table publications(id uuid primary key default gen_random_uuid(), category text check(category in ('news','cohorts','research/data')), title text not null, body text not null, published boolean default false, created_at timestamptz default now());
alter table staff enable row level security;
alter table cases enable row level security;
alter table events enable row level security;
alter table throttle enable row level security;
alter table outbox enable row level security;
alter table publications enable row level security;
revoke all on staff,cases,events,throttle,outbox,publications from anon,authenticated;
grant all on staff,cases,events,throttle,outbox,publications to service_role;
create function receive_case(payload jsonb,ip_hash text,mail_hash text) returns uuid language plpgsql set search_path=public as $$
declare ref uuid; k text; n int;
begin
delete from throttle where expires<now();
foreach k in array array[ip_hash,mail_hash] loop
insert into throttle values(k,now()+interval '15 minutes',1)
on conflict(bucket) do update set hits=throttle.hits+1 returning hits into n;
if n>6 then raise exception 'limited'; end if;
end loop;
insert into cases(request_id,kind,email,answers) values((payload->>'id')::uuid,payload->>'path',payload->>'email',payload)
on conflict(request_id) do nothing returning id into ref;
if ref is null then
select id into strict ref from cases where request_id=(payload->>'id')::uuid and answers=payload;
return ref;
end if;
insert into events(case_id,action) values(ref,'received');
insert into outbox(case_id,kind) values(ref,'staff');
if payload->>'email' is not null then insert into outbox(case_id,kind) values(ref,'receipt'); end if;
return ref;
end $$;
create function review_case(ref uuid, reviewer uuid, expected integer, decision text, memo text, reply text) returns void language plpgsql set search_path=public as $$
declare c cases;
begin
if not exists(select 1 from staff where id=reviewer) then raise exception 'denied'; end if;
select * into strict c from cases where id=ref and revision=expected for update;
if decision is null or (decision<>c.status and not (case
when c.kind like 'apply/%' then (c.status='new' and decision='in_review') or (c.status in ('in_review','needs_information','interview','waitlisted') and decision in ('in_review','needs_information','interview','waitlisted','accepted','declined','withdrawn'))
when c.kind='research/data/request' then (c.status='new' and decision='review') or (c.status in ('review','clarification') and decision in ('clarification','approved','denied')) or (c.status in ('approved','denied') and decision='closed')
else (c.status='new' and decision='triaged') or (c.status in ('triaged','in_progress','awaiting_reply') and decision in ('in_progress','awaiting_reply','resolved','closed')) end)) then raise exception 'invalid transition';end if;
update cases set revision=revision+1,status=decision where id=ref;
insert into events(case_id,actor,action,note) values(ref,reviewer,decision,memo);
if length(reply)>0 and c.email is not null then
insert into outbox(case_id,kind,body) values(ref,'reply',reply);
end if;
end $$;
create function claim_mail() returns setof outbox language sql set search_path=public as $$
update outbox set state='sending', attempts=attempts+1,next_try=now()+interval '5 minutes'
where id in (select id from outbox where state in ('queued','sending') and next_try<=now() and attempts<5 and created_at>now()-interval '23 hours' order by created_at limit 5 for update skip locked) returning *;
$$;
revoke execute on function receive_case(jsonb,text,text),review_case(uuid,uuid,integer,text,text,text),claim_mail() from public,anon,authenticated;
grant execute on function receive_case(jsonb,text,text),review_case(uuid,uuid,integer,text,text,text),claim_mail() to service_role;
commit;
