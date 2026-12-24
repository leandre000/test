"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomInt, randomUUID } from "node:crypto";
import { Resend } from "resend";
import { db, identity, rateKey } from "./server";
import { matches, tag } from "./email-proof";

async function context() {
  const user = await identity();
  const token = (await cookies()).get("rcil")?.value;
  if (!user?.emailAccess || !token) redirect("/sign-in");
  if (user.admin) redirect("/admin");
  return { user, token, key: rateKey(), store: db().from("throttle") };
}
export async function sendCode() {
  const { user, token, key, store } = await context();
  const env = process.env;
  if (
    !env.RESEND_API_KEY ||
    !env.RCIL_EMAIL_FROM ||
    env.VERCEL_ENV !== "production"
  )
    redirect("/workspace?mail=failed");
  const now = Date.now();
  const prefix = "staff-" + tag(key, "recipient", user.id) + "-";
  const bucket = prefix + Math.floor(now / 120000);
  const expires = new Date(now + 600000).toISOString();
  const { error } = await store.insert({ bucket, expires, hits: 0 });
  if (error)
    redirect(
      error.code === "23505"
        ? "/workspace?mail=limit"
        : "/workspace?mail=failed",
    );
  const code = randomInt(10000000, 100000000).toString();
  const nonce = randomUUID();
  const proof = tag(key, "code", token, bucket, nonce, code);
  const sent = await new Resend(env.RESEND_API_KEY).emails.send({
    from: env.RCIL_EMAIL_FROM,
    to: user.email,
    subject: "RCIL staff sign-in code",
    text:
      "Your RCIL sign-in code is " +
      code +
      ". It expires in 10 minutes. Do not share it. If you did not request this code, change your RCIL password.",
  });
  if (sent.error || !sent.data?.id) redirect("/workspace?mail=failed");
  (await cookies()).set("rcil-challenge", [bucket, nonce, proof].join("."), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  redirect("/workspace?mail=sent");
}
export async function verifyCode(form: FormData) {
  const { user, token, key, store } = await context();
  const jar = await cookies();
  const [bucket, nonce, proof] = (jar.get("rcil-challenge")?.value || "").split(
    ".",
  );
  const fail = "/workspace?mail=invalid";
  if (
    !bucket.startsWith("staff-" + tag(key, "recipient", user.id) + "-") ||
    !nonce ||
    !proof
  )
    redirect(fail);
  const { data } = await store
    .select("hits")
    .eq("bucket", bucket)
    .gt("expires", new Date().toISOString())
    .maybeSingle();
  if (!data || data.hits >= 5) redirect(fail);
  const code = String(form.get("code") ?? "").trim();
  const ok =
    /^[0-9]{8}$/.test(code) &&
    matches(tag(key, "code", token, bucket, nonce, code), proof);
  const updated = await store
    .update({ hits: ok ? 5 : data.hits + 1 })
    .eq("bucket", bucket)
    .eq("hits", data.hits)
    .gt("expires", new Date().toISOString())
    .select("hits")
    .maybeSingle();
  if (!updated.data || !ok) redirect(fail);
  jar.delete("rcil-challenge");
  jar.set("rcil-email", tag(key, "verified", token, user.email), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 3300,
  });
  redirect("/admin");
}
