import { Resend } from "resend";
import { brandedEmail } from "./email-brand";
import { db, staffOnly } from "./server";
import { forms, known } from "./content";

export async function notifyStaff(reference: string) {
  if (!staffOnly()) return;
  const client = db();
  const { data, error } = await client.rpc("claim_staff_notice", {
    preferred: reference,
  });
  if (error) {
    console.error("RCIL staff queue unavailable");
    return;
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  for (const job of data) {
    const title = known(forms, job.category)
      ? forms[job.category][0]
      : "New submission";
    const message = [
      "A submission is ready for review.",
      title,
      "Reference " + job.ref,
      "Find this reference in the cases table of the RCIL Supabase project.",
      process.env.SUPABASE_PROJECT_REF
        ? "https://supabase.com/dashboard/project/" +
          process.env.SUPABASE_PROJECT_REF +
          "/editor"
        : "https://supabase.com/dashboard",
    ].join("\n\n");
    let provider: string | undefined;
    for (let i = 0; i < 2 && !provider; i++) {
      try {
        const response = await resend.emails.send(
          {
            from: process.env.RCIL_EMAIL_FROM!,
            to: process.env.RCIL_STAFF_NOTIFICATION_EMAIL!,
            subject:
              "RCIL • New submission • " + title + " • " + job.ref.slice(0, 8),
            text: message,
            html: brandedEmail(message),
          },
          { idempotencyKey: job.job_id },
        );
        provider = response.data?.id;
      } catch {
        /* Retry using the same durable job ID. */
      }
      if (!provider && i === 0)
        await new Promise((resolve) => setTimeout(resolve, 1200));
    }
    const { error: saveError } = await client
      .from("outbox")
      .update(
        provider
          ? { state: "sent", provider }
          : { state: job.attempt >= 5 ? "failed" : "queued" },
      )
      .eq("id", job.job_id)
      .eq("state", "sending")
      .eq("attempts", job.attempt);
    if (saveError || !provider) console.error("RCIL staff notice needs retry");
  }
}
