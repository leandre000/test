import { emailEligible, matches, tag } from "./email-proof";
import { databaseConfig } from "./provider-config";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
const env = process.env;
const config = databaseConfig(env);
export const configured = () =>
  !!(config.url && config.secret && config.publishable);
export const ready = () =>
  configured() &&
  env.INTAKE_OPEN === "true" &&
  env.EMAIL_MODE === "live" &&
  !!(
    env.RESEND_API_KEY &&
    env.RCIL_EMAIL_FROM &&
    env.RCIL_REPLY_TO &&
    env.RCIL_STAFF_NOTIFICATION_EMAIL &&
    env.CRON_SECRET &&
    env.APP_URL?.startsWith("https://") &&
    env.RATE_LIMIT_HMAC_SECRET &&
    env.RESEND_WEBHOOK_SECRET &&
    env.VERCEL === "1"
  );
export function db() {
  return createClient(config.url!, config.secret!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
export function auth() {
  return createClient(config.url!, config.publishable!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
export async function identity() {
  const token = (await cookies()).get("rcil")?.value;
  if (!token || !configured()) return null;
  const {
    data: { user },
  } = await auth().auth.getUser(token);
  if (!user?.email_confirmed_at || !user.email) return null;
  const { data } = await db()
    .from("staff")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();
  const enrolled = user.factors?.some((f) => f.status === "verified") ?? false;
  const emailAccess = emailEligible(
    user.email,
    env.RCIL_STAFF_NOTIFICATION_EMAIL,
    !!data,
    enrolled,
  );
  const emailVerified =
    emailAccess &&
    matches(
      tag(rateKey(), "verified", token, user.email),
      (await cookies()).get("rcil-email")?.value,
    );
  return {
    emailAccess,
    id: user.id,
    email: user.email,
    enrolled: user.factors?.some((f) => f.status === "verified") ?? false,
    admin:
      emailVerified ||
      (!!data &&
        JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString())
          .aal === "aal2"),
  };
}
import { staffMode } from "./staff-mode";
import { createHmac } from "node:crypto";
export const staffOnly = () => configured() && staffMode(env);
export const intakeOpen = () => ready() || staffOnly();
export function rateKey() {
  return (
    env.RATE_LIMIT_HMAC_SECRET ||
    createHmac("sha256", config.secret!).update("rcil.intake.rate.v1").digest()
  );
}
