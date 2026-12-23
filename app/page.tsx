import { Published } from "./published";
import { funds } from "../lib/content";
import Demo from "./demo";
import {
  ArrowRight,
  ArrowUpRight,
  GraduationCap,
  BookOpen,
  MessagesSquare,
  Sparkles,
} from "lucide-react";
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap grid">
          <div>
            <b className="eyebrow">
              <i />
              Research Companionship and Intelligence Lab
            </b>
            <h1>
              Developing and enriching universities <em>from within.</em>
            </h1>
            <p>
              Our model pairs university students with trained research
              companions and an AI second reader. They challenge your reasoning.
              The writing stays yours.
            </p>
            <div className="row actions">
              <a className="btn" href="/apply/student">
                Apply for research support <ArrowRight size={18} />
              </a>
              <a className="btn light" href="/apply/companion">
                Be a companion
              </a>
            </div>
            <div className="row minor">
              <a href="/universities/register">
                <GraduationCap />
                Register your university <ArrowUpRight />
              </a>
              <a href="/research/collaborate">
                Research with us <ArrowUpRight />
              </a>
            </div>
          </div>
          <Demo />
        </div>
      </section>
      <section className="wrap center">
        <b className="eyebrow">
          <i />
          What we believe
          <i />
        </b>
        <h2>
          Research is a skill you build <em>by doing.</em>
        </h2>
        <p>
          Today’s students will help shape Rwanda’s public decisions. Learning
          to question evidence now helps them make better decisions later.
        </p>
        <div className="cards">
          {[MessagesSquare, Sparkles, BookOpen].map((Icon, i) => (
            <a
              className="tile"
              key={i}
              href={["/what-we-do", "/ai-companion", "/learn"][i]}
            >
              <Icon />
              <h3>
                {
                  [
                    "A human companion",
                    "An AI second reader",
                    "Practical lessons",
                  ][i]
                }
              </h3>
              {
                [
                  "In our twice-weekly model, bring a draft, test one claim together and revise it yourself.",
                  "Try questions that uncover missing evidence and gaps in your reasoning.",
                  "Build a research plan, check your sources and explain how you used AI.",
                ][i]
              }
              <ArrowUpRight />
            </a>
          ))}
        </div>
      </section>
      {[
        [
          "Field research",
          "Travel to Transform",
          "Start with a question in the field. Explore how local observations can inform university research.",
          "research/travel-to-transform",
          "Explore fieldwork",
          "research/data",
          "Request data",
        ],
        [
          "Get involved",
          "Join the work",
          "Train as a companion, bring the model to your university or propose a research collaboration.",
          "apply",
          "Find your role",
          "support",
          "Support a cohort, companion, laptop or training",
        ],
        [
          "Our cohorts",
          "Our Ambassadors to Ripple",
          "Student stories will appear here with permission.",
          "cohorts",
          "Our cohorts",
          "news",
          "Latest news",
        ],
        [
          "Feedback",
          "What could we do better?",
          "Tell us where the model could better serve your university.",
          "feedback",
          "Give feedback",
          "contact",
          "Contact us",
        ],
      ].map(([tag, title, p, a, b, c, d]) => (
        <section className="strip" key={tag}>
          <div className="wrap">
            <b className="eyebrow">{tag}</b>
            <h2>{title}</h2>
            <p>{p}</p>
            {tag === "Get involved" && (
              <div className="cards funding">
                {funds.map((f, i) => (
                  <a
                    key={f}
                    className="tile"
                    href={"/support/pledge?fund=" + i}
                  >
                    {f} ↗
                  </a>
                ))}
              </div>
            )}
            <div className="row">
              <a className="btn" href={"/" + a}>
                {b}
              </a>
              <a href={"/" + c}>{d} ↗</a>
              {tag === "Our cohorts" && (
                <div style={{ width: "100%" }}>
                  <h3>Latest news</h3>
                  <Published category="news" limit={2} />
                </div>
              )}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
