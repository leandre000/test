import { test } from "node:test";
import assert from "node:assert/strict";
import { tag, matches, emailEligible } from "../lib/email-proof.ts";
test("email verification requires matching staff recipient without existing MFA", () => {
  const email = "staff@example.invalid";
  assert.ok(emailEligible(email, email, true, false));
  assert.ok(!emailEligible(email, email, false, false));
  assert.ok(!emailEligible(email, email, true, true));
  assert.ok(!emailEligible(email, "other@example.invalid", true, false));
  assert.ok(!emailEligible(email, undefined, true, false));
});
test("email proof cannot transfer across sessions, addresses or purposes", () => {
  const proof = tag("fixture", "verified", "session", "address");
  assert.ok(matches(proof, proof));
  for (const candidate of [
    undefined,
    "",
    tag("fixture", "verified", "other", "address"),
    tag("fixture", "verified", "session", "other"),
    tag("fixture", "code", "session", "address"),
  ])
    assert.ok(!matches(proof, candidate));
});
import ts from "typescript";
import { readFileSync } from "node:fs";
import * as proof from "../lib/email-proof.ts";
test("staff code rejects mismatches, expires after five attempts and cannot replay", async () => {
  const source = readFileSync(
    new URL("../lib/email-access.ts", import.meta.url),
    "utf8",
  );
  const js = ts.transpile(source, {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  });
  let hits = 0,
    code;
  const jar = new Map([["rcil", { value: "fixture-session" }]]);
  const store = {
    insert: async () => ({}),
    select() {
      return this;
    },
    eq() {
      return this;
    },
    gt() {
      return this;
    },
    update(v) {
      hits = v.hits;
      return this;
    },
    maybeSingle: async () => ({ data: { hits } }),
  };
  const modules = {
    "next/headers": {
      cookies: async () => ({
        get: (k) => jar.get(k),
        set: (k, value) => jar.set(k, { value }),
        delete: (k) => jar.delete(k),
      }),
    },
    "next/navigation": {
      redirect: (path) => {
        throw Error(path);
      },
    },
    "node:crypto": await import("node:crypto"),
    resend: {
      Resend: class {
        emails = {
          send: async ({ text }) => {
            code = text.match(/[0-9]{8}/)[0];
            return { data: { id: "mock" } };
          },
        };
      },
    },
    "./server": {
      identity: async () => ({
        id: "fixture",
        email: "staff@example.invalid",
        emailAccess: true,
      }),
      rateKey: () => "fixture",
      db: () => ({ from: () => store }),
    },
    "./email-proof": proof,
  };
  const actions = {};
  new Function("exports", "require", "process", js)(
    actions,
    (k) => modules[k],
    {
      env: {
        RESEND_API_KEY: "mock",
        RCIL_EMAIL_FROM: "mock",
        VERCEL_ENV: "production",
      },
    },
  );
  const verify = (value) => actions.verifyCode({ get: () => value });
  await assert.rejects(actions.sendCode(), /mail=sent/);
  const original = jar.get("rcil-challenge");
  jar.set("rcil", { value: "another-session" });
  await assert.rejects(verify(code), /mail=invalid/);
  jar.set("rcil", { value: "fixture-session" });
  await assert.rejects(verify(code), /admin/);
  assert.ok(jar.has("rcil-email"));
  jar.set("rcil-challenge", original);
  await assert.rejects(verify(code), /mail=invalid/);
  hits = 0;
  for (let i = 0; i < 5; i++)
    await assert.rejects(verify("invalid"), /mail=invalid/);
  await assert.rejects(verify(code), /mail=invalid/);
});
