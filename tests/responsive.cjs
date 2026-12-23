const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const { forms, pages } = await import("../lib/content.ts");
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const page = await browser.newPage({
      baseURL: process.env.TEST_ORIGIN || "http://127.0.0.1:3000",
    });
    const failures = [];
    const sizes = [
      320, 360, 390, 480, 640, 768, 900, 901, 1024, 1101, 1280, 1440, 1920,
    ];
    const paths = [
      "",
      ...Object.keys(pages),
      ...Object.keys(forms),
      "sign-in",
      "workspace",
      "admin",
      "not-present",
    ];
    for (const path of paths) {
      await page.goto("/" + path);
      await page.evaluate(() => document.fonts.ready);
      for (const width of path === "" ? sizes : [320, 390, 768, 1024, 1440]) {
        const height = width === 768 ? 360 : 900;
        await page.setViewportSize({ width, height });
        const problems = await page.evaluate(() => {
          const problems = [];
          for (const heading of document.querySelectorAll(
            "h1,h2,h3,h4,h5,h6",
          )) {
            for (const node of [heading, ...heading.querySelectorAll("*")]) {
              if (
                !getComputedStyle(node).fontFamily.includes("Manrope Variable")
              )
                problems.push(
                  "Unexpected heading font: " + heading.textContent,
                );
            }
          }
          if (document.documentElement.scrollWidth > innerWidth)
            problems.push("page overflow");
          for (const el of document.querySelectorAll(
            "header a,header summary,main h1,main h2,main a,button,input,textarea,select,.panel,.demo,.tile,footer a",
          )) {
            const r = el.getBoundingClientRect();
            if (!r.width) continue;
            if (
              r.right > innerWidth + 1 ||
              r.left < -1 ||
              (el.scrollWidth > el.clientWidth + 2 && el.tagName !== "SELECT")
            )
              problems.push(
                el.tagName +
                  " " +
                  el.className +
                  " " +
                  el.textContent.slice(0, 30),
              );
          }
          return problems;
        });
        if (problems.length) failures.push([path, width, problems]);
        if (
          !path &&
          [320, 768, 901, 1101, 1440].includes(width) &&
          process.env.CAPTURE
        )
          await page.screenshot({
            path: process.env.CAPTURE + "/" + width + ".png",
            fullPage: true,
          });
        if (!path && [320, 768, 1101].includes(width)) {
          const menu = page.locator(width < 1101 ? ".mobile" : ".explore");
          await menu.locator("summary").click();
          const box = await menu.locator("aside").boundingBox();
          assert(box && box.y + box.height <= height && box.x >= 0);
          await page.keyboard.press("Escape");
          assert.equal(await menu.locator("aside").isVisible(), false);
        }
      }
    }
    console.log(
      paths.length + " routes checked",
      JSON.stringify(failures.slice(0, 8)),
    );
    assert.equal(failures.length, 0);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
