export function brandedEmail(message: string) {
  const logo = new URL(
    "/brand/rcil-wordmark.png",
    process.env.APP_URL || "https://rcil-lab.vercel.app",
  );
  const body = message
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\n", "<br>");
  return `<div style="background:white;padding:24px;border-top:5px solid #74d54b;color:#0d3b6b;font:16px/1.6 Arial,sans-serif"><img src="${logo.href}" alt="RCIL" width="144" height="45"><p>${body}</p></div>`;
}
