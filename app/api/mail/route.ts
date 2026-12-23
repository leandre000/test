import { Resend } from "resend";
import { db, ready } from "../../../lib/server";
export const maxDuration = 60;
export async function GET(req: Request) {
  if (
    !ready() ||
    req.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET
  )
    return new Response(null, { status: 403 });
  const client = db(),
    resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await client.rpc("claim_mail");
  if (error) return new Response(null, { status: 503 });
  for (const job of data) {
    const { data: c } = await client
      .from("cases")
      .select("email")
      .eq("id", job.case_id)
      .single();
    const staff = job.kind === "staff";
    const text = staff
      ? "A new submission is ready for review. Sign in at " +
        process.env.APP_URL +
        "/admin"
      : job.kind === "reply"
        ? job.body
        : "Thank you for contacting RCIL. We received your submission. This receipt does not confirm acceptance, funding or data access.";
    const message =
      text +
      "\n\nReference " +
      job.case_id +
      "\nResearch Companionship and Intelligence Lab";
    try {
      const result = await resend.emails.send(
        {
          from: process.env.RCIL_EMAIL_FROM!,
          to: staff ? process.env.RCIL_STAFF_NOTIFICATION_EMAIL! : c!.email,
          replyTo: process.env.RCIL_REPLY_TO!,
          subject:
            "RCIL • " +
            (staff
              ? "New submission"
              : job.kind === "reply"
                ? "Response from our team"
                : "Submission received"),
          text: message,
          html:
            "<h1>RCIL</h1><p>" +
            message
              .replaceAll("&", "&amp;")
              .replaceAll("<", "&lt;")
              .replaceAll(">", "&gt;")
              .replaceAll("\n", "<br>") +
            "</p>",
        },
        { idempotencyKey: job.id },
      );
      if (!result.data) throw Error();
      await client
        .from("outbox")
        .update({ state: "sent", provider: result.data.id })
        .eq("id", job.id)
        .eq("state", "sending");
    } catch {
      await client
        .from("outbox")
        .update({ state: job.attempts >= 5 ? "failed" : "queued" })
        .eq("id", job.id)
        .eq("state", "sending");
    }
  }
  return Response.json({ processed: data.length });
}
