import test from "node:test";
import assert from "node:assert/strict";
import { handleCommunityApi } from "../src/community/http.mjs";

const env = {
  IFJ_COMMUNITY_SUPABASE_URL: "https://ruqomiqjvuwhkpiaalgu.supabase.co",
  IFJ_COMMUNITY_SUPABASE_ANON_KEY: "test-publishable-key"
};

test("returns null for routes owned by other Core modules", async () => {
  const response = await handleCommunityApi(new Request("https://ifj.test/api/core/health"), env);
  assert.equal(response, null);
});

test("serves public institutions through the isolated Supabase adapter", async () => {
  const response = await handleCommunityApi(
    new Request("https://ifj.test/api/community/institutions"),
    env,
    async () => new Response(JSON.stringify([{ id: "a", name: "LBH Contoh" }]), { status: 200 })
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { institutions: [{ id: "a", name: "LBH Contoh" }] });
  assert.match(response.headers.get("Cache-Control"), /max-age=60/);
});

test("serves published articles through the isolated Supabase adapter", async () => {
  const response = await handleCommunityApi(
    new Request("https://ifj.test/api/community/articles"),
    env,
    async () => new Response("[]", { status: 200 })
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { articles: [] });
});

test("keeps complaint intake and tracking disabled", async () => {
  for (const path of ["/api/community/reports", "/api/community/reports/track"]) {
    const response = await handleCommunityApi(
      new Request("https://ifj.test" + path, { method: "POST", body: "{}" }),
      env,
      async () => { throw new Error("database must not be contacted"); }
    );
    assert.equal(response.status, 503);
    assert.match((await response.json()).error, /belum dibuka/);
  }
});

test("does not leak Supabase errors to API consumers", async () => {
  const response = await handleCommunityApi(
    new Request("https://ifj.test/api/community/institutions"),
    env,
    async () => new Response(JSON.stringify({ message: "internal database detail" }), { status: 500 })
  );
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /internal database detail/);
});

test("serves public organizing collections through read-only routes", async () => {
  const paths = [
    ["/api/community/organizations", "organizations", "community_organizations"],
    ["/api/community/projects", "projects", "community_projects"],
    ["/api/community/tasks", "tasks", "community_tasks"],
    ["/api/community/events", "events", "community_events"],
    ["/api/community/resources", "resources", "community_resource_posts"]
  ];
  for (const [path, key, table] of paths) {
    let requested;
    const response = await handleCommunityApi(
      new Request("https://ifj.test" + path), env,
      async (url) => {
        requested = new URL(url);
        return new Response("[]", { status: 200 });
      }
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { [key]: [] });
    assert.equal(requested.pathname.split("/").pop(), table);
  }
});
