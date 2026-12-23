import { after } from "next/server";
import { notifyStaff } from "../../../lib/staff-notice";
export const maxDuration = 60;
import { createHmac } from "node:crypto";
import { db, intakeOpen, staffOnly, rateKey } from "../../../lib/server";
import { parseRequest } from "../../../lib/validate";
export async function POST(req: Request) {
  if (!intakeOpen()) return new Response(null, { status: 503 });
  if (
    req.headers.get("origin") !== process.env.APP_URL ||
    req.headers.get("content-type") !== "application/json"
  )
    return new Response(null, { status: 403 });
  const size = Number(req.headers.get("content-length"));
  if (!size || size > 24000) return new Response(null, { status: 413 });
  const input = parseRequest(await req.json().catch(() => null));
  if (!input) return new Response(null, { status: 400 });
  const digest = (v: string) =>
    createHmac("sha256", rateKey()).update(v).digest("hex");
  const { data, error } = await db().rpc(
    staffOnly() ? "receive_staff_case" : "receive_case",
    {
      payload: input,
      ip_hash: digest(
        req.headers.get("x-vercel-forwarded-for") ||
          req.headers.get("x-forwarded-for") ||
          "unknown",
      ),
      mail_hash: digest(input.email || input.id),
    },
  );
  if (!error && data && staffOnly()) after(() => notifyStaff(data));
  return error
    ? new Response(null, { status: error.message === "limited" ? 429 : 503 })
    : Response.json({ reference: data });
}
