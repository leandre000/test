import { Resend } from "resend";
const env = process.env;
const recipient = env.RCIL_STAFF_NOTIFICATION_EMAIL;
if (env.VERCEL_ENV === "production" && env.EMAIL_MODE === "test" &&
    env.APP_URL === "https://rcil-lab.vercel.app" &&
    env.VERCEL_GIT_COMMIT_MESSAGE?.startsWith("test: verify RCIL sender RCIL-7A92")) {
  if (!recipient || recipient !== env.RCIL_REPLY_TO ||
      env.RCIL_EMAIL_FROM !== "RCIL <onboarding@resend.dev>" ||
      !env.RESEND_API_KEY) throw new Error("Test sender configuration mismatch");
  const {data, error} = await new Resend(env.RESEND_API_KEY).emails.send({
    from: env.RCIL_EMAIL_FROM,
    to: recipient,
    replyTo: env.RCIL_REPLY_TO,
    subject: "RCIL email delivery test | RCIL-7A92",
    text: "Hello Leandre,\n\nThis is the requested delivery test from the RCIL website on Vercel through Resend. No action is needed.\n\nhttps://rcil-lab.vercel.app\n\nResearch Companionship and Intelligence Lab",
  }, {idempotencyKey: "rcil-vercel-test-7a92"});
  if (!data?.id) throw new Error("Test delivery failed: " + (error?.name || "unknown"));
  console.log("Resend accepted RCIL-7A92");
}
