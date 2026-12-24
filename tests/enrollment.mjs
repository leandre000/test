import { test } from "node:test";
import assert from "node:assert/strict";
import { enrollmentError } from "../lib/enrollment-error.ts";
test("MFA errors distinguish password, codes, disabled enrollment and throttling", () => {
  assert.match(enrollmentError("invalid_credentials"), /password/);
  assert.match(enrollmentError("mfa_verification_failed"), /fresh six-digit/);
  assert.match(enrollmentError("mfa_totp_enroll_not_enabled"), /disabled/);
  assert.match(enrollmentError(undefined, 429), /Wait/);
  assert.doesNotMatch(enrollmentError("unknown"), /password|unknown/);
});
