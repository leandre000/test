export function staffMode(env: Record<string, string | undefined>) {
  return (
    env.INTAKE_OPEN === "staff_only" &&
    env.EMAIL_MODE === "test" &&
    env.VERCEL_ENV === "production" &&
    env.APP_URL?.startsWith("https://") === true &&
    !!env.RESEND_API_KEY &&
    !!env.RCIL_STAFF_NOTIFICATION_EMAIL &&
    env.RCIL_STAFF_NOTIFICATION_EMAIL === env.RCIL_REPLY_TO &&
    env.RCIL_EMAIL_FROM === "RCIL <onboarding@resend.dev>"
  );
}
