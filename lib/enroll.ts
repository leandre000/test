"use server";
import { auth, identity } from "./server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { enrollmentError } from "./enrollment-error";

export async function enroll(
  previous: { key: string; error: string },
  input: FormData,
) {
  const response = await submitEnrollment(input);
  if (response.startsWith("key:")) return { key: response, error: "" };
  const key =
    typeof previous?.key === "string" &&
    input.has("factor") &&
    previous.key.split(":")[1] === input.get("factor")
      ? previous.key
      : "";
  return { key, error: response };
}
async function submitEnrollment(input: FormData) {
  const u = await identity();
  if (!u) redirect("/sign-in?expired=1");
  if (u.emailAccess) redirect("/workspace");
  if (u.enrolled) redirect("/sign-in?mfa=1");
  const client = auth();
  const { data, error } = await client.auth.signInWithPassword({
    email: u.email,
    password: String(input.get("password") ?? ""),
  });
  if (error) return enrollmentError(error.code, error.status);
  if (!data.user || data.user.id !== u.id || !data.session)
    redirect("/sign-in");
  const factors = await client.auth.mfa.listFactors();
  if (factors.error)
    return enrollmentError(factors.error.code, factors.error.status);
  if (factors.data.all.some((f) => f.status === "verified"))
    redirect("/sign-in");
  if (input.has("factor")) {
    const factorId = String(input.get("factor"));
    const code = String(input.get("code")).trim();
    if (!/^[0-9]{6}$/.test(code))
      return enrollmentError("mfa_verification_failed");
    const result = await client.auth.mfa.challengeAndVerify({ factorId, code });
    if (result.error)
      return enrollmentError(result.error.code, result.error.status);
    (await cookies()).set("rcil", result.data.access_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 3300,
    });
    redirect("/workspace");
  }
  for (const f of factors.data.all) {
    if (f.status !== "unverified" || f.factor_type !== "totp") continue;
    const removed = await client.auth.mfa.unenroll({ factorId: f.id });
    if (removed.error && removed.error.code !== "mfa_factor_not_found")
      return enrollmentError(removed.error.code, removed.error.status);
  }
  const result = await client.auth.mfa.enroll({
    factorType: "totp",
    issuer: "RCIL",
    friendlyName: "RCIL " + crypto.randomUUID().slice(0, 8),
  });
  if (result.error)
    return (
      "Setup key unavailable. " +
      enrollmentError(result.error.code, result.error.status)
    );
  return "key:" + result.data.id + ":" + result.data.totp.secret;
}
