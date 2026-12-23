const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const { forms, pages } = await import("../lib/content.ts");
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const page = await browser.newPage({
      baseURL: process.env.TEST_ORIGIN || "http://127.0.0.1:3000",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      for (const selector of [".hero h1 em", ".center h2 em"]) {
        assert(
          await page.locator(selector).evaluate((phrase) => {
            const title = getComputedStyle(phrase.parentElement);
            const accent = getComputedStyle(phrase);
            return (
              ["fontFamily", "fontWeight", "fontStyle", "fontSize"].every(
                (key) => title[key] === accent[key],
              ) && phrase.getBoundingClientRect().right <= innerWidth
            );
          }),
          selector,
        );
      }
      assert.equal(await page.locator(".brand img").count(), 2);
      assert(
        await page
          .locator(".brand img")
          .evaluateAll((images) =>
            images.every((img) => img.complete && img.naturalWidth > 0),
          ),
      );
      assert((await page.locator("meta[property='og:image']").count()) > 0);
      await page.screenshot({ path: "docs/home-" + width + ".png" });
      await page.getByText("Challenge back", { exact: true }).first().click();
      await page.getByText(/You might argue/).waitFor({ timeout: 6000 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    for (const path of [
      ...Object.keys(pages),
      ...Object.keys(forms),
      "workspace",
      "admin",
    ]) {
      const res = await page.goto("/" + path);
      assert.equal(res.status(), 200, path);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      );
      if (forms[path])
        assert(await page.getByRole("button", { name: "Submit" }).isDisabled());
    }
    await page.goto("/learn/think-before-you-prompt");
    await page.locator("textarea").first().fill("Local fixture");
    await page.getByRole("checkbox").check();
    await page.reload();
    await page
      .locator("textarea")
      .first()
      .evaluate((el) => el.focus());
    await page.waitForFunction(
      () => document.querySelector("textarea").value === "Local fixture",
      null,
      { timeout: 5000 },
    );
    assert.equal(
      (await page.request.post("/api/intake", { data: {} })).status(),
      503,
    );
    assert.equal((await page.request.get("/api/mail")).status(), 403);
    assert.equal((await page.request.get("/unknown")).status(), 404);
    assert.deepEqual(errors, []);
    console.log("Browser checks passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
