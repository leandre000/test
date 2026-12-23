import { notFound } from "next/navigation";
import { pages, forms, known, funds } from "../../lib/content";
import Course from "../course";
import Demo from "../demo";
import Intake from "../intake";
import { intakeOpen } from "../../lib/server";
import { Published, entry } from "../published";
type Props = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ fund?: string; q?: string }>;
};
function info(path: string) {
  if (known(forms, path)) return forms[path].slice(0, 2) as string[];
  if (known(pages, path)) return pages[path];
  return notFound();
}
export async function generateMetadata({ params }: Props) {
  const path = (await params).slug.join("/");
  if (!known(forms, path) && !known(pages, path)) {
    const p = await entry(path);
    return { title: p.title, description: p.body.slice(0, 150) };
  }
  const [title, description] = info(path);
  return { title, description };
}
export default async function Page({ params, searchParams }: Props) {
  const path = (await params).slug.join("/");
  if (!known(forms, path) && !known(pages, path)) {
    const p = await entry(path);
    return (
      <article className="wrap article">
        <a href={"/" + p.category}>← Back to {p.category}</a>
        <h1>{p.title}</h1>
        <p style={{ whiteSpace: "pre-wrap" }}>{p.body}</p>
        {p.category === "research/data" && (
          <a href="/research/data/request">Request access ↗</a>
        )}
      </article>
    );
  }
  const [title, desc, ...links] = info(path);
  return (
    <div className="wrap article">
      <a href="/">← RCIL</a>
      <h1>{title}</h1>
      <p>{desc}</p>
      {known(forms, path) && (
        <Intake path={path} open={intakeOpen()} fund={(await searchParams).fund} />
      )}
      {path === "learn/think-before-you-prompt" && <Course />}
      {path === "ai-companion" && <Demo />}
      {["news", "cohorts", "research/data"].includes(path) && (
        <Published category={path} q={(await searchParams).q} />
      )}
      {path === "support" && (
        <div className="cards">
          {funds.map((f, i) => (
            <a key={f} className="tile" href={"/support/pledge?fund=" + i}>
              {f} ↗
            </a>
          ))}
        </div>
      )}
      <div className="cards">
        {links.map((p) => (
          <a key={p} className="tile" href={"/" + p}>
            {info(p)[0]} ↗
          </a>
        ))}
      </div>
    </div>
  );
}

