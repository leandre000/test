import { createHmac, timingSafeEqual } from "node:crypto";
export function tag(
  key: string | Buffer,
  purpose: string,
  ...values: string[]
) {
  return createHmac("sha256", key)
    .update(JSON.stringify(["rcil.staff.v1", purpose, ...values]))
    .digest("hex");
}
export function matches(expected: string, actual: string | undefined) {
  return (
    !!actual &&
    /^[0-9a-f]{64}$/.test(actual) &&
    timingSafeEqual(Buffer.from(expected), Buffer.from(actual))
  );
}
export function emailEligible(
  email: string,
  recipient: string | undefined,
  staff: boolean,
  enrolled: boolean,
) {
  return (
    !!recipient &&
    staff &&
    !enrolled &&
    email.toLowerCase() === recipient.toLowerCase()
  );
}
