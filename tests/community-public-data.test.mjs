import test from "node:test";
import assert from "node:assert/strict";
import { createCommunityPublicDataClient } from "../src/community/public-data.mjs";
const env = {
  IFJ_COMMUNITY_SUPABASE_URL: "https://ruqomiqjvuwhkpiaalgu.supabase.co",
  IFJ_COMMUNITY_SUPABASE_ANON_KEY: "test-publishable-key"
};
test("lists only active and verified institutions with bounded fields", async () => {
  let captured;
  const client = createCommunityPublicDataClient(env, async (url, options) => {
    captured = { url: new URL(url), options };
    return new Response(JSON.stringify([{ id: "1", name: "LBH Uji" }]), { status: 200 });
  });
  const rows = await client.listInstitutions();
  assert.equal(rows.length, 1);
  assert.equal(captured.url.pathname, "/rest/v1/community_institutions");
  assert.equal(captured.url.searchParams.get("active"), "eq.true");
  assert.equal(captured.url.searchParams.get("verified"), "eq.true");
  assert.equal(captured.url.searchParams.get("limit"), "100");
  assert.equal(captured.options.headers.apikey, "test-publishable-key");
  assert.equal(captured.options.method, "GET");
});
test("lists only published articles and limits results", async () => {
  let captured;
  const client = createCommunityPublicDataClient(env, async (url) => {
    captured = new URL(url);
    return new Response("[]", { status: 200 });
  });
  await client.listPublishedArticles();
  assert.equal(captured.pathname, "/rest/v1/community_articles");
  assert.equal(captured.searchParams.get("status"), "eq.published");
  assert.equal(captured.searchParams.get("limit"), "50");
});
test("rejects missing configuration before making a request", () => {
  assert.throws(() => createCommunityPublicDataClient({}), /IFJ_COMMUNITY_SUPABASE_URL/);
});
test("rejects non-HTTPS Supabase endpoints", () => {
  assert.throws(() => createCommunityPublicDataClient({
    ...env, IFJ_COMMUNITY_SUPABASE_URL: "http://example.supabase.co"
  }), /HTTPS/);
});
test("does not expose provider response details on errors", async () => {
  const client = createCommunityPublicDataClient(env, async () =>
    new Response(JSON.stringify({ message: "secret SQL detail" }), { status: 500 })
  );
  await assert.rejects(() => client.listInstitutions(), (error) => {
    assert.equal(error.message, "Community public data is temporarily unavailable.");
    assert.equal(error.message.includes("secret SQL detail"), false);
    return true;
  });
});
