import { cache } from "react";
import { configured, db } from "../lib/server";
import { notFound } from "next/navigation";
import { z } from "zod";
export const categories = ["news", "cohorts", "research/data"];
export const entry = cache(async (path: string) => {
  const split = path.lastIndexOf("/"),
    category = path.slice(0, split),
    id = path.slice(split + 1);
  if (
    !categories.includes(category) ||
    !configured() ||
    !z.uuid().safeParse(id).success
  )
    notFound();
  const { data } = await db()
    .from("publications")
    .select("title,body")
    .eq("id", id)
    .eq("category", category)
    .eq("published", true)
    .single();
  if (!data) notFound();
  return { ...data, category };
});
export async function Published({
  category,
  q = "",
  limit = 100,
}: {
  category: string;
  q?: string;
  limit?: number;
}) {
  const term = typeof q === "string" ? q.trim().slice(0, 80) : "";
  if (!configured()) return <p>No entries published yet.</p>;
  let list = db()
    .from("publications")
    .select("id,title,body")
    .eq("category", category)
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (term) list = list.ilike("title", "%" + term.replace(/[%_]/g, "") + "%");
  const { data, error } = await list;
  if (error) return <p>Content temporarily unavailable.</p>;
  return (
    <>
      {category === "research/data" && (
        <form className="row">
          <label>
            Search dataset titles
            <input type="search" name="q" maxLength={80} defaultValue={term} />
          </label>
          <button className="btn">Search</button>
        </form>
      )}
      {data.length ? (
        data.map((p) => (
          <article key={p.id} className="panel">
            <h3>
              <a href={"/" + category + "/" + p.id}>{p.title} ↗</a>
            </h3>
            <p>
              {p.body.slice(0, 200)}
              {p.body.length > 200 ? "…" : ""}
            </p>
          </article>
        ))
      ) : (
        <p>{term ? "No matching datasets." : "No entries published yet."}</p>
      )}
    </>
  );
}
