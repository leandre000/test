import { test } from "node:test";
import assert from "node:assert/strict";
import { staffMode } from "../lib/staff-mode.ts";
const env = {
  INTAKE_OPEN: "staff_only",
  EMAIL_MODE: "test",
  VERCEL_ENV: "production",
  APP_URL: "https://example.org",
  RESEND_API_KEY: "fixture",
  RCIL_STAFF_NOTIFICATION_EMAIL: "staff@example.org",
  RCIL_REPLY_TO: "staff@example.org",
  RCIL_EMAIL_FROM: "RCIL <onboarding@resend.dev>",
};
test("test sender requires a matching staff inbox and production opt-in", () => {
  assert.equal(staffMode(env), true);
  for (const change of [
    { INTAKE_OPEN: "false" },
    { VERCEL_ENV: "preview" },
    { EMAIL_MODE: "live" },
    { RCIL_REPLY_TO: "other@example.org" },
    { RESEND_API_KEY: "" },
  ])
    assert.equal(staffMode({ ...env, ...change }), false);
});
