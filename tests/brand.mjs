import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { brandedEmail } from "../lib/email-brand.ts";
test("RCIL production artwork has the intended dimensions", () => {
  for (const [file, width, height] of [
    ["public/brand/rcil-wordmark.png", 512, 160],
    ["public/brand/rcil-logo.png", 1200, 300],
    ["app/icon.png", 64, 64],
    ["app/apple-icon.png", 180, 180],
    ["app/opengraph-image.png", 1200, 630],
  ]) {
    const data = readFileSync(file);
    assert.equal(data.readUInt32BE(16), width, file);
    assert.equal(data.readUInt32BE(20), height, file);
  }
});
test("notification templates show the RCIL logo and escape plain text", () => {
  const html = brandedEmail("Test <script> & review");
  assert.ok(html.includes("/brand/rcil-wordmark.png"));
  assert.ok(html.includes('alt="RCIL"'));
  assert.ok(html.includes("&lt;script&gt; &amp; review"));
});
