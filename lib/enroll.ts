"use server";
import { auth, identity } from "./server";
import { cookies } from "next/headers";
export async function enroll(previous: string, input: FormData) {
  const u = await identity();
  const fail = "Setup failed. Check your credentials or ask the team for help.";
  if (!u) return fail;
  const client = auth();
  const { data, error } = await client.auth.signInWithPassword({
    email: u.email,
    password: String(input.get("password")),
  });
  if (
    error ||
    data.user.id !== u.id ||
    data.user.factors?.some((f) => f.status === "verified")
  )
    return fail;
  if (input.has("factor")) {
    const result = await client.auth.mfa.challengeAndVerify({
      factorId: String(input.get("factor")),
      code: String(input.get("code")),
    });
    if (!result.data) return fail;
    (await cookies()).delete("rcil");
    return "Verified. Sign in again with your code.";
  }
  for (const f of data.user.factors || [])
    if (f.status === "unverified")
      await client.auth.mfa.unenroll({ factorId: f.id });
  const result = await client.auth.mfa.enroll({
    factorType: "totp",
    issuer: "RCIL",
  });
  return result.data
    ? "key:" + result.data.id + ":" + result.data.totp.secret
    : fail;
}
