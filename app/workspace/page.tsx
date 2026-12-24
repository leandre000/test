import { sendCode, verifyCode } from "../../lib/email-access";
import Enroll from "./enroll";
import { enroll } from "../../lib/enroll";
import { identity, db } from "../../lib/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export default async function Workspace({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string; mail?: string }>;
}) {
  const user = await identity();
  const mail = (await searchParams).mail;
  if (!user) redirect("/sign-in");
  const { data, error } = await db()
    .from("cases")
    .select("id,kind,status")
    .eq("email", user.email.toLowerCase())
    .order("created_at", { ascending: false });
  return (
    <div className="wrap article">
      <h1>Your workspace</h1>
      {user.admin && <a href="/admin">Open staff console</a>}
      <a href="/learn">Learning →</a>
      <h2>Your requests</h2>
      {error
        ? "Requests unavailable."
        : !data.length
          ? "No requests linked to this verified email."
          : data.map((c) => (
              <p key={c.id}>
                {c.kind} · {c.status} · {c.id}
              </p>
            ))}
      {user.emailAccess ? (
        user.admin ? (
          <p>Email verified.</p>
        ) : (
          <section className="panel">
            <h2>Verify your email</h2>
            <p>Send a one-time code to {user.email} to open the staff inbox.</p>
            {mail === "sent" && (
              <p role="status">
                Check your inbox and spam folder. The code expires in 10
                minutes.
              </p>
            )}
            {mail === "limit" && (
              <p role="alert">
                Use the last code or wait two minutes before requesting another.
              </p>
            )}
            {mail === "failed" && (
              <p role="alert">
                Could not send a code. Please try again in two minutes.
              </p>
            )}
            {mail === "invalid" && (
              <p role="alert">
                Code incorrect, expired or already used. Request a new code
                after five attempts.
              </p>
            )}
            <form action={sendCode}>
              <button className="btn">Send email code</button>
            </form>
            <form action={verifyCode}>
              <label>
                Eight-digit email code
                <input
                  name="code"
                  pattern="[0-9]{8}"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                />
              </label>
              <button className="btn">Open staff inbox</button>
            </form>
          </section>
        )
      ) : user.enrolled || user.admin ? (
        <p className="panel">
          Authenticator verified.{" "}
          {!user.admin && (
            <a href="/sign-in">Sign in with your six-digit code</a>
          )}
        </p>
      ) : (
        <Enroll
          action={enroll}
          expanded={(await searchParams).setup === "authenticator"}
        />
      )}
      <form
        action={async () => {
          "use server";
          const jar = await cookies();
          jar.delete("rcil");
          jar.delete("rcil-email");
          jar.delete("rcil-challenge");
          redirect("/");
        }}
      >
        <button className="btn">Sign out</button>
      </form>
    </div>
  );
}
