import { auth, configured } from "../../lib/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
async function login(form: FormData) {
  "use server";
  if (!configured()) redirect("/sign-in");
  const client = auth();
  const { data, error } = await client.auth.signInWithPassword({
    email: String(form.get("email")),
    password: String(form.get("password")),
  });
  if (error || !data.session) redirect("/sign-in?error=1");
  let token = data.session.access_token;
  const factor = data.user.factors?.find(
    (f) => f.status === "verified" && f.factor_type === "totp",
  );
  if (factor) {
    if (!String(form.get("code") ?? "").trim()) redirect("/sign-in?mfa=1");
    const result = await client.auth.mfa.challengeAndVerify({
      factorId: factor.id,
      code: String(form.get("code")).trim(),
    });
    if (!result.data) redirect("/sign-in?error=1");
    token = result.data.access_token;
  }
  (await cookies()).set("rcil", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 3300,
  });
  redirect("/workspace");
}
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; expired?: string; mfa?: string }>;
}) {
  return (
    <div className="wrap article">
      <h1>Sign in</h1>
      {(await searchParams).expired && (
        <p role="alert">
          Your session expired. Sign in again to continue setup.
        </p>
      )}
      {(await searchParams).mfa && (
        <p role="alert">
          Your authenticator is already set up. Sign in with your password and a
          fresh six-digit code.
        </p>
      )}
      {configured() ? (
        <form action={login} className="panel">
          <p>For invited accounts with a verified email address.</p>
          <label>
            Email
            <input type="email" name="email" required />
          </label>
          <label>
            Password
            <input type="password" name="password" required />
          </label>
          <label>
            Authenticator app code (leave blank for email verification)
            <input name="code" autoComplete="one-time-code" />
          </label>
          {(await searchParams).error && (
            <p role="alert">Check your credentials and authenticator code.</p>
          )}
          <button className="btn">Sign in</button>
        </form>
      ) : (
        <p>Account access is not open yet.</p>
      )}
      <a href="/learn">Explore independent learning →</a>
    </div>
  );
}
