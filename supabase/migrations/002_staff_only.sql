begin;
-- Keep a receipt decision in the audit trail without scheduling applicant mail.
create or replace function public.receive_staff_case(payload jsonb, ip_hash text, mail_hash text)
returns uuid language plpgsql set search_path=public as $$
declare ref uuid;
begin
  ref := public.receive_case(payload, ip_hash, mail_hash);
  update public.outbox set state='suppressed'
    where case_id=ref and kind='receipt' and state='queued';
  return ref;
end $$;

create or replace function public.claim_staff_notice(preferred uuid)
returns table(job_id uuid, ref uuid, category text, attempt int)
language sql set search_path=public as $$
  with picked as (
    select id from public.outbox
    where kind='staff' and state in ('queued','sending') and next_try<=now()
      and attempts<5 and created_at>now()-interval '23 hours'
    order by (case_id=preferred) desc, created_at limit 2 for update skip locked
  ), claimed as (
    update public.outbox set state='sending', attempts=attempts+1,
      next_try=now()+interval '2 minutes'
    where id in (select id from picked)
    returning id,case_id,attempts
  )
  select j.id,j.case_id,c.kind,j.attempts from claimed j join public.cases c on c.id=j.case_id;
$$;
create index if not exists outbox_case_idx on public.outbox(case_id);
revoke execute on function public.receive_staff_case(jsonb,text,text),public.claim_staff_notice(uuid) from public,anon,authenticated;
grant execute on function public.receive_staff_case(jsonb,text,text),public.claim_staff_notice(uuid) to service_role;
notify pgrst, 'reload schema';
commit;
