import { test } from "node:test";
import assert from "node:assert/strict";
import { databaseConfig } from "../lib/provider-config.ts";
test("Vercel Supabase integration uses distinct server and public credentials", () => {
  const c = databaseConfig({
    NEXT_PUBLIC_SUPABASE_URL: "https://example.org",
    SUPABASE_SECRET_KEY: "server",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "public",
  });
  assert.deepEqual(c, {
    url: "https://example.org",
    secret: "server",
    publishable: "public",
  });
  assert.equal(
    databaseConfig({ NEXT_PUBLIC_SUPABASE_ANON_KEY: "client" }).secret,
    undefined,
  );
});
test("explicit private deployment settings take precedence", () => {
  assert.equal(
    databaseConfig({
      SUPABASE_SERVER_SECRET_KEY: "private",
      SUPABASE_SERVICE_ROLE_KEY: "legacy",
    }).secret,
    "private",
  );
});
