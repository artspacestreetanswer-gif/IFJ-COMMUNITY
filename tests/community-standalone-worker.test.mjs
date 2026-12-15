import test from "node:test";
import assert from "node:assert/strict";
import { handleStandaloneRequest } from "../src/community/standalone-worker.mjs";

function makeEnv() {
  const requested = [];
  return {
    requested,
    ASSETS: {
      async fetch(request) {
        requested.push(new URL(request.url).pathname);
        return new Response("asset:" + new URL(request.url).pathname, { status: 200 });
      }
    }
  };
}

test("standalone root serves Community home asset", async () => {
  const env = makeEnv();
  const response = await handleStandaloneRequest(new Request("https://community.example/"), env);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "asset:/community/index.html");
  assert.deepEqual(env.requested, ["/community/index.html"]);
});

test("standalone friendly routes map to existing Community assets", async () => {
  const env = makeEnv();
  const response = await handleStandaloneRequest(new Request("https://community.example/intelligence"), env);
  assert.equal(response.status, 200);
  assert.deepEqual(env.requested, ["/community/intelligence.html"]);
});

test("canonical mounted-module routes also resolve in standalone mode", async () => {
  const env = makeEnv();
  const response = await handleStandaloneRequest(new Request("https://community.example/community/osint"), env);
  assert.equal(response.status, 200);
  assert.deepEqual(env.requested, ["/community/osint-recon.html"]);
});

test("section aliases redirect while preserving their page anchor", async () => {
  const env = makeEnv();
  const response = await handleStandaloneRequest(new Request("https://community.example/community/aduan"), env);
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("Location"), "https://community.example/community/index.html#aduan");
  assert.deepEqual(env.requested, []);
});

test("legacy D1 complaint endpoints are never passed to static assets", async () => {
  const env = makeEnv();
  const response = await handleStandaloneRequest(new Request("https://community.example/api/reports", { method: "POST" }), env);
  assert.equal(response.status, 404);
  assert.deepEqual(env.requested, []);
});

test("Community complaint intake remains disabled", async () => {
  const env = makeEnv();
  const response = await handleStandaloneRequest(new Request("https://community.example/api/community/reports", { method: "POST" }), env);
  assert.equal(response.status, 503);
  assert.deepEqual(env.requested, []);
});

test("standalone responses include baseline security headers", async () => {
  const env = makeEnv();
  const response = await handleStandaloneRequest(new Request("https://community.example/"), env);
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(response.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.equal(response.headers.get("Permissions-Policy"), "camera=(), microphone=(), geolocation=()");
});

test("default Wrangler config targets standalone Community without D1", async () => {
  const { readFile } = await import("node:fs/promises");
  const config = await readFile(new URL("../wrangler.toml", import.meta.url), "utf8");
  assert.match(config, /name\s*=\s*"ifj-community-standalone"/);
  assert.match(config, /main\s*=\s*"src\/community\/standalone-worker\.mjs"/);
  assert.match(config, /directory\s*=\s*"\.\/public"/);
  assert.doesNotMatch(config, /d1_databases|database_id/i);
});

test("Wrangler sends all standalone paths through the Worker adapter", async () => {
  const { readFile } = await import("node:fs/promises");
  const config = await readFile(new URL("../wrangler.toml", import.meta.url), "utf8");
  assert.match(config, /run_worker_first\s*=\s*\["\/\*"\]/);
});
