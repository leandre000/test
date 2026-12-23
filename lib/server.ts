import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
const env = process.env;
export const configured = () =>
  !!(
    env.SUPABASE_URL &&
    env.SUPABASE_SERVER_SECRET_KEY &&
    env.SUPABASE_PUBLISHABLE_KEY
  );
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
  return createClient(env.SUPABASE_URL!, env.SUPABASE_SERVER_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
export function auth() {
  return createClient(env.SUPABASE_URL!, env.SUPABASE_PUBLISHABLE_KEY!, {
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
  return {
    id: user.id,
    email: user.email,
    admin:
      !!data &&
      JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString())
        .aal === "aal2",
  };
}
