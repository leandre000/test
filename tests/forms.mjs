import { test } from "node:test";
import assert from "node:assert/strict";
import { forms, pages } from "../lib/content.ts";
import { parseRequest } from "../lib/validate.ts";
const basic = {
  id: crypto.randomUUID(),
  website: "",
  path: "feedback",
  message: "This is test feedback.",
  consent: "on",
};
for (const [path, [, , fields]] of Object.entries(forms)) {
  test(path + " requires consent and bounded fields", () => {
    const good = {
      ...basic,
      name: "Fixture",
      email: "A@example.org",
      path,
      ...Object.fromEntries(
        fields.map((f) => [
          f,
          f === "Funding route" ? "Fund a laptop" : "answer",
        ]),
      ),
    };
    assert.equal(parseRequest(good)?.email, "a@example.org");
    for (const change of [
      { email: "invalid" },
      { message: "x".repeat(2501) },
      { website: "spam" },
      { consent: undefined },
      { id: "1" },
      { status: "accepted" },
      ...fields.map((f) => ({ [f]: " " })),
    ])
      assert.equal(parseRequest({ ...good, ...change }), null);
  });
}
test("anonymous only for feedback", () => {
  assert.ok(parseRequest(basic));
  for (const path of ["contact", "__proto__", "constructor", "apply/student"])
    assert.equal(parseRequest({ ...basic, path }), null);
});
test("all content destinations exist", () => {
  for (const p of Object.values(pages))
    for (const path of p.slice(2))
      assert.ok(Object.hasOwn(forms, path) || Object.hasOwn(pages, path));
});
