import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Script } from "node:vm";

const pages = [
  "public/community/index.html",
  "public/community/intelligence.html",
  "public/community/osint-recon.html",
  "public/community/kotak-alat.html",
  "public/community/organisasi.html"
];

test("all Community page inline scripts parse as JavaScript", async () => {
  for (const path of pages) {
    const html = await readFile(new URL("../" + path, import.meta.url), "utf8");
    const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
    assert.ok(scripts.length > 0, path + " should contain an inline script");
    scripts.forEach((match, index) => {
      assert.doesNotThrow(() => new Script(match[1]), path + " script " + index);
    });
  }
});

test("organizing workspace is local-first and provides data portability", async () => {
  const html = await readFile(new URL("../public/community/organisasi.html", import.meta.url), "utf8");
  assert.match(html, /localStorage/);
  assert.match(html, /ifj-community-board-v1/);
  assert.match(html, /Ekspor cadangan JSON/);
  assert.match(html, /Impor JSON/);
  assert.match(html, /Hapus semua data lokal/);
  assert.doesNotMatch(html, /fetch\s*\(/);
});

test("Community demo does not submit complaint or tracking forms to an API", async () => {
  const html = await readFile(new URL("../public/community/index.html", import.meta.url), "utf8");
  assert.match(html, /Posko Aduan belum aktif/);
  assert.match(html, /Pelacakan aduan belum aktif/);
  assert.doesNotMatch(html, /api\("\/api\/community\/reports/);
});

test("OSINT Recon is local-first and does not expose a generic proxy", async () => {
  const html = await readFile(new URL("../public/community/osint-recon.html", import.meta.url), "utf8");
  assert.match(html, /crypto\.subtle\.digest\("SHA-256"/);
  assert.match(html, /MAX_FILE_BYTES=25\*1024\*1024/);
  assert.match(html, /noopener noreferrer/);
  assert.match(html, /URLScan/);
  assert.match(html, /crt\.sh/);
  assert.doesNotMatch(html, /fetch\s*\(/);
  assert.doesNotMatch(html, /\/api\/proxy/);
});

test("organizing workspace validates imported records and reports storage failures", async () => {
  const html = await readFile(new URL("../public/community/organisasi.html", import.meta.url), "utf8");
  assert.match(html, /MAX_IMPORT_BYTES=1024\*1024/);
  assert.match(html, /function validateState/);
  assert.match(html, /Penyimpanan gagal/);
  assert.match(html, /finally\{e\.target\.value=""\}/);
});

test("Intelligence Workbench bounds file hashing and rejects impossible chronology dates", async () => {
  const html = await readFile(new URL("../public/community/intelligence.html", import.meta.url), "utf8");
  assert.match(html, /MAX_HASH_FILE_BYTES=25\*1024\*1024/);
  assert.match(html, /parsed\.toISOString\(\)\.slice\(0,10\)!==m\[1\]/);
});

test("OSINT IPv6 validation delegates syntax checking to the URL parser", async () => {
  const html = await readFile(new URL("../public/community/osint-recon.html", import.meta.url), "utf8");
  assert.match(html, /new URL\("http:\/\/\["+value+"\]"\)/);
});
