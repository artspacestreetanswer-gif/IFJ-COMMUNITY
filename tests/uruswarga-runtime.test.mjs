import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const path = new URL("../public/community/uruswarga.html", import.meta.url);

test("UrusWarga is clearly marked Coming Soon and has no active data form", async () => {
  const html = await readFile(path, "utf8");
  assert.match(html, /COMING SOON/i);
  assert.match(html, /belum menerima data, dokumen, atau laporan pengguna/i);
  assert.doesNotMatch(html, /<form\b|<input\b|<textarea\b/i);
  assert.doesNotMatch(html, /fetch\s*\(|localStorage|sessionStorage|indexedDB/i);
  assert.match(html, /Drianda Alpha \(RIAN\)/);
  assert.match(html, /Street Answer Artspace/);
});
