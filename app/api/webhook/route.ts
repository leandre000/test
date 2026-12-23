import { Resend } from "resend";
import { db, configured } from "../../../lib/server";
export async function POST(req: Request) {
  if (
    !configured() ||
    !process.env.RESEND_WEBHOOK_SECRET ||
    !process.env.RESEND_API_KEY
  )
    return new Response(null, { status: 503 });
  const h = (k: string) => req.headers.get("svix-" + k) || "";
  let event;
  try {
    event = new Resend(process.env.RESEND_API_KEY).webhooks.verify({
      payload: await req.text(),
      headers: {
        id: h("id"),
        timestamp: h("timestamp"),
        signature: h("signature"),
      },
      webhookSecret: process.env.RESEND_WEBHOOK_SECRET,
    });
  } catch {
    return new Response(null, { status: 400 });
  }
  if (
    [
      "email.delivered",
      "email.bounced",
      "email.complained",
      "email.failed",
    ].includes(event.type) &&
    "email_id" in event.data
  ) {
    const client = db(),
      id = event.data.email_id;
    const { data } = await client
      .from("outbox")
      .select("state")
      .eq("provider", id)
      .single();
    if (!data) return new Response(null, { status: 503 });
    if (data.state === "sent" || event.type === "email.complained") {
      const { error } = await client
        .from("outbox")
        .update({ state: event.type.slice(6) })
        .eq("provider", id)
        .eq("state", data.state);
      if (error) return new Response(null, { status: 503 });
    }
  }
  return new Response(null, { status: 204 });
}
