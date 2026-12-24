import Enroll from "./enroll";
import { enroll } from "../../lib/enroll";
import { identity, db } from "../../lib/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export default async function Workspace({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string }>;
}) {
  const user = await identity();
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
      {user.enrolled || user.admin ? (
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
          (await cookies()).delete("rcil");
          redirect("/");
        }}
      >
        <button className="btn">Sign out</button>
      </form>
    </div>
  );
}
