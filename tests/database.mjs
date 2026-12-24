import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { forms, funds } from "../lib/content.ts";
import { parseRequest } from "../lib/validate.ts";
const pg = new PGlite();
await pg.exec(
  "create schema auth; create table auth.users(id uuid primary key); create role service_role bypassrls; create role anon; create role authenticated;",
);
await pg.exec(readFileSync("supabase/migrations/001_operations.sql", "utf8"));
const request = {
  id: crypto.randomUUID(),
  path: "apply/student",
  email: "fixture@example.org",
};
const receive = () =>
  pg.query("select receive_case($1,'host','mail') as id", [request]);
const id = (await receive()).rows[0].id;
assert.equal((await receive()).rows[0].id, id);
assert.equal((await pg.query("select * from claim_mail()")).rows.length, 2);
assert.equal((await pg.query("select * from claim_mail()")).rows.length, 0);
const staff = crypto.randomUUID();
const review = (revision, state) =>
  pg.query("select review_case($1,$2,$3,$4,'note','reply')", [
    id,
    staff,
    revision,
    state,
  ]);
await assert.rejects(review(0, "in_review"));
await pg.query("insert into auth.users values ($1)", [staff]);
await pg.query("insert into staff values ($1)", [staff]);
await assert.rejects(review(0, "accepted"));
await review(0, "in_review");
await assert.rejects(review(0, "accepted"));
await review(1, "accepted");
for (let i = 0; i < 4; i++) await receive();
await assert.rejects(receive(), /limited/);
await pg.exec(readFileSync("supabase/migrations/002_staff_only.sql", "utf8"));
const staffRequest = { ...request, id: crypto.randomUUID() };
const submitStaff = () =>
  pg.query("select receive_staff_case($1,'host2','mail2') as id", [
    staffRequest,
  ]);
const ref = (await submitStaff()).rows[0].id;
assert.equal((await submitStaff()).rows[0].id, ref);
const claimStaff = () =>
  pg.query("select * from claim_staff_notice($1)", [ref]);
const jobs = (await claimStaff()).rows;
assert.equal(jobs.length, 1);
assert.equal(jobs[0].ref, ref);
assert.equal(jobs[0].category, request.path);
assert.equal((await claimStaff()).rows.length, 0);
assert.equal(
  (
    await pg.query(
      "select state from outbox where case_id=$1 and kind='receipt'",
      [ref],
    )
  ).rows[0].state,
  "suppressed",
);
for (const role of ["anon", "authenticated"]) {
  await pg.exec("set role " + role);
  await assert.rejects(pg.query("select * from cases"));
  await assert.rejects(receive());
  await assert.rejects(submitStaff());
  await assert.rejects(claimStaff());
  await pg.exec("reset role");
}
async function checkSubmission(path, anonymous = false) {
  const id = crypto.randomUUID();
  const answers = Object.fromEntries(
    forms[path][2].map((field) => [
      field,
      field === "Funding route" ? funds[0] : "Fixture for " + field,
    ]),
  );
  const input = {
    id,
    path,
    website: "",
    message: "Local database fixture only.",
    consent: "on",
    ...(anonymous ? {} : { name: "Fixture", email: "fixture@example.org" }),
    ...answers,
  };
  const payload = parseRequest(input);
  assert.ok(payload, path);
  const save = async () => {
    const result = await pg.query("select receive_staff_case($1,$2,$3) as id", [
      payload,
      "host-" + id,
      "mail-" + id,
    ]);
    return result.rows[0].id;
  };
  const reference = await save();
  assert.equal(await save(), reference, path);
  const saved = await pg.query(
    "select id, kind, answers, email from cases where request_id=$1",
    [id],
  );
  assert.deepEqual(
    saved.rows,
    [{ id: reference, kind: path, answers: input, email: input.email ?? null }],
    path,
  );
  const notices = await pg.query(
    "select state from outbox where case_id=$1 and kind='staff'",
    [reference],
  );
  assert.deepEqual(notices.rows, [{ state: "queued" }], path);
}
for (const path of Object.keys(forms)) await checkSubmission(path);
await checkSubmission("feedback", true);
await pg.close();
console.log("Database checks passed");
