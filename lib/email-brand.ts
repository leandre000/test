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
  return `<div style="background:white;padding:24px;color:#172b31;font:16px/1.6 Arial,sans-serif"><img src="${logo.href}" alt="RCIL" width="144" height="45"><p>${body}</p></div>`;
}
