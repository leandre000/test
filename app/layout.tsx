import "./style.css";
import { Heart, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
export const metadata = {
  title: {
    default: "RCIL • Research Companionship and Intelligence Lab",
    template: "%s | RCIL",
  },
  description:
    "Explore research companionship for university students in Rwanda.",
  robots: { index: false, follow: false },
};
const links = [
  ["What we do", "what-we-do"],
  ["About us", "about"],
  ["Our cohorts", "cohorts"],
  ["News", "news"],
  ["AI platform", "ai-companion"],
];
function Brand() {
  return (
    <a className="brand" href="/">
      <svg viewBox="0 0 48 48" width="44" aria-hidden>
        <path
          fill="#087873"
          d="M2 10Q15 10 22 19V43Q14 35 2 35ZM46 10Q33 10 26 19V43Q34 35 46 35Z"
        />
        <circle cx="24" cy="8" r="6" fill="#eca435" />
        <path
          stroke="white"
          fill="none"
          strokeWidth="2"
          d="M6 21L18 27M42 21L30 27"
        />
      </svg>
      RCIL
    </a>
  );
}
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header>
          <div className="wrap bar">
            <Brand />
            <nav>
              {links.map(([n, p]) => (
                <a key={p} href={"/" + p}>
                  {n}
                </a>
              ))}
              <details>
                <summary>Explore</summary>
                <aside>
                  <a href="/learn">Learning</a>
                  <a href="/research">Research</a>
                  <a href="/universities">Universities</a>
                  <a href="/workspace">Workspace</a>
                </aside>
              </details>
            </nav>
            <a className="donate" href="/support">
              <Heart size={17} />
              Donate
            </a>
            <a className="btn" href="/apply">
              Apply <ArrowUpRight size={17} />
            </a>
            <details className="mobile">
              <summary>Menu</summary>
              <aside>
                {[
                  ...links,
                  ["Learning", "learn"],
                  ["Research", "research"],
                  ["Universities", "universities"],
                  ["Donate", "support"],
                  ["Workspace", "workspace"],
                ].map(([n, p]) => (
                  <a key={p} href={"/" + p}>
                    {n}
                  </a>
                ))}
              </aside>
            </details>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer>
          <div className="wrap">
            <Brand />
            <p>Research Companionship and Intelligence Lab</p>
            <div className="row">
              {[
                "contact",
                "feedback",
                "privacy",
                "academic-integrity",
                "terms",
                "accessibility",
                "sign-in",
              ].map((p) => (
                <a key={p} href={"/" + p}>
                  {p.replace("-", " ")}
                </a>
              ))}
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
