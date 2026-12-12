import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Script, createContext } from "node:vm";

const path = new URL("../public/community/uruswarga.html", import.meta.url);

function boot(html) {
  const nodes = new Map();
  const get = (id) => {
    if (!nodes.has(id)) nodes.set(id, {
      value: "", textContent: "", hidden: false, className: "",
      children: [], listeners: {},
      addEventListener(type, fn) { this.listeners[type] = fn; },
      replaceChildren(...items) { this.children = [...items]; },
      append(...items) { this.children.push(...items); },
      focus() {}
    });
    return nodes.get(id);
  };
  const document = {
    getElementById: get,
    createElement: (tag) => ({
      tagName: tag, children: [], textContent: "", className: "",
      append(...items) { this.children.push(...items); }
    })
  };
  const script = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)].at(-1)?.[1];
  assert.ok(script, "UrusWarga page should contain its application script");
  new Script(script).runInContext(createContext({ document, console }));
  return { get };
}

test("UrusWarga compares normalized name and date text locally", async () => {
  const html = await readFile(path, "utf8");
  const { get } = boot(html);
  get("a-name").value = "  Siti   Aminah ";
  get("b-name").value = "siti aminah";
  get("a-date").value = "12-03-2001";
  get("b-date").value = "12-03-2001";
  get("compare").listeners.click();
  assert.equal(get("result-rows").children.length, 2);
  assert.equal(get("result-rows").children[0].children[3].textContent, "Sama");
  assert.match(get("summary").textContent, /tidak membuktikan/);
});

test("UrusWarga flags differing values and incomplete comparisons", async () => {
  const html = await readFile(path, "utf8");
  const { get } = boot(html);
  get("a-name").value = "Budi";
  get("b-name").value = "Budi Santoso";
  get("a-date").value = "";
  get("b-date").value = "2000-01-01";
  get("compare").listeners.click();
  assert.equal(get("result-rows").children[0].children[3].textContent, "Berbeda");
  assert.equal(get("result-rows").children[1].children[3].textContent, "Belum lengkap");
  assert.match(get("summary").textContent, /Lengkapi/);
});

test("UrusWarga clears all fields and does not upload or persist personal data", async () => {
  const html = await readFile(path, "utf8");
  const { get } = boot(html);
  get("a-name").value = "Nama contoh";
  get("clear").listeners.click();
  assert.equal(get("a-name").value, "");
  assert.equal(get("results").hidden, true);
  assert.doesNotMatch(html, /fetch\\s*\\(/);
  assert.doesNotMatch(html, /localStorage|sessionStorage|indexedDB/);
  assert.match(html, /tidak ada foto, berkas, atau isi formulir yang diunggah/i);
});
