import { db, identity, ready } from "../../lib/server";
import { forms, known } from "../../lib/content";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import Review from "./review";
async function requireAdmin() {
  const u = await identity();
  if (!u?.admin) redirect("/sign-in");
  return u;
}
async function save(f: FormData) {
  "use server";
  const u = await requireAdmin();
  const input = z
    .object({
      ref: z.uuid(),
      expected: z.coerce.number().int().nonnegative(),
      decision: z.string().max(40),
      memo: z.string().trim().max(3000),
      reply: z.string().trim().max(5000),
    })
    .parse(Object.fromEntries(f));
  if (input.reply && (!ready() || f.get("approve") !== "on"))
    redirect("/admin?error=1");
  const { error } = await db().rpc("review_case", { ...input, reviewer: u.id });
  if (error) redirect("/admin?error=1");
  revalidatePath("/admin");
}
async function publish(f: FormData) {
  "use server";
  await requireAdmin();
  const p = db().from("publications");
  const { error } = f.has("id")
    ? await p
        .update({ published: f.get("mode") === "approve" })
        .eq("id", z.uuid().parse(f.get("id")))
    : await p.insert(
        z
          .object({
            category: z.enum(["news", "cohorts", "research/data"]),
            title: z.string().trim().min(1).max(160),
            body: z.string().trim().min(1).max(8000),
          })
          .parse(Object.fromEntries(f)),
      );
  if (error) redirect("/admin?error=1");
  revalidatePath("/admin");
}
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; error?: string; page?: string }>;
}) {
  await requireAdmin();
  const { kind, error, page } = await searchParams,
    client = db(),
    offset = Math.max(0, parseInt(page || "0") || 0) * 25;
  let query = client
    .from("cases")
    .select(
      "*,events(action,note,created_at),outbox(kind,state,body,created_at)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false });
  if (kind && known(forms, kind)) query = query.eq("kind", kind);
  const { data, count, error: err } = await query.range(offset, offset + 24);
  const posts = await client
    .from("publications")
    .select("*")
    .order("created_at", { ascending: false });
  return (
    <div className="wrap article">
      <a href="/workspace">← Workspace</a>
      <h1>Staff inbox</h1>
      {error && (
        <p role="alert">Change rejected. Check the current status and retry.</p>
      )}
      <form className="row">
        <label>
          Queue
          <select name="kind" defaultValue={kind}>
            <option value="">All submissions</option>
            {Object.entries(forms).map(([k, [v]]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <button className="btn">Filter</button>
      </form>
      <p>{err ? "Inbox unavailable" : count + " submissions"}</p>
      {data?.map((c) => (
        <details className="panel" key={c.id}>
          <summary>
            {c.kind} · {c.status} ·{" "}
            {new Date(c.created_at).toLocaleString("en-GB", {
              timeZone: "Africa/Kigali",
            })}
          </summary>
          <p>{c.id}</p>
          {Object.entries(c.answers).map(([k, v]) => (
            <div key={k}>
              <strong>{k}</strong> {String(v)}
            </div>
          ))}
          <h3>History</h3>
          {c.events.map(
            (
              e: { action: string; note: string; created_at: string },
              i: number,
            ) => (
              <p key={i}>
                {e.created_at} · {e.action} {e.note}
              </p>
            ),
          )}
          {c.outbox.map(
            (e: { kind: string; state: string; body: string }, i: number) => (
              <p key={i}>
                {e.kind} · {e.state} {e.body}
              </p>
            ),
          )}
          <Review
            action={save}
            id={c.id}
            revision={c.revision}
            kind={c.kind}
            status={c.status}
            email={ready() ? c.email : null}
          />
        </details>
      ))}
      <div className="row">
        {[-1, 1].map(
          (n) =>
            offset + n * 25 >= 0 &&
            offset + n * 25 < (count || 0) && (
              <a
                key={n}
                href={
                  "/admin?kind=" +
                  encodeURIComponent(kind || "") +
                  "&page=" +
                  (offset / 25 + n)
                }
              >
                {n < 0 ? "Previous" : "Next"}
              </a>
            ),
        )}
      </div>
      <h2>Publications</h2>
      <form action={publish} className="panel">
        <label>
          Section
          <select name="category">
            <option>news</option>
            <option>cohorts</option>
            <option>research/data</option>
          </select>
        </label>
        <label>
          Headline
          <input required name="title" maxLength={160} />
        </label>
        <label>
          Approved public copy
          <textarea required name="body" maxLength={8000} />
        </label>
        <button>Save as draft</button>
      </form>
      {posts.data?.map((p) => (
        <form className="panel" action={publish} key={p.id}>
          <input type="hidden" name="id" value={p.id} />
          {p.category}
          <h3>{p.title}</h3>
          <p>{p.body}</p>
          <button name="mode" value={p.published ? "hide" : "approve"}>
            {p.published ? "Unpublish" : "Approve and publish"}
          </button>
        </form>
      ))}
    </div>
  );
}
