import "./style.css";
import Menu from "./menu";
import { Heart, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
export const viewport = { themeColor: "#0d3b6b" };
export const metadata = {
  metadataBase: new URL(process.env.APP_URL || "https://rcil-lab.vercel.app"),
  twitter: { card: "summary_large_image", images: ["/opengraph-image.png"] },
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
function Brand({ full = false }: { full?: boolean }) {
  return (
    <a className="brand" href="/">
      {full ? (
        <img
          src="/brand/rcil-logo.png"
          width="400"
          height="100"
          alt="RCIL — Research Companionship and Intelligence Lab"
        />
      ) : (
        <img
          src="/brand/rcil-wordmark.png"
          width="128"
          height="40"
          alt="RCIL home"
        />
      )}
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
              <Menu label="Explore">
                <aside>
                  <a href="/learn">Learning</a>
                  <a href="/research">Research</a>
                  <a href="/universities">Universities</a>
                  <a href="/workspace">Workspace</a>
                </aside>
              </Menu>
            </nav>
            <a className="donate" href="/support">
              <Heart size={17} />
              Donate
            </a>
            <a className="btn" href="/apply">
              Apply <ArrowUpRight size={17} />
            </a>
            <Menu label="Menu" mobile>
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
            </Menu>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer>
          <div className="wrap">
            <Brand full />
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
