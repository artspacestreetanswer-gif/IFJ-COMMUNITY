import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const html = await readFile(new URL("../public/community/organisasi.html", import.meta.url), "utf8");
const script = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)].at(-1)?.[1];
assert.ok(script, "organisasi page should have a runtime script");

class Element {
  constructor(id = "") { this.id=id; this.listeners={}; this.children=[]; this.textContent=""; this.value=""; this.files=[]; this.dataset={}; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  dispatch(type, event={}) { for (const fn of this.listeners[type] || []) fn({ preventDefault(){}, currentTarget:this, target:this, ...event }); }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children=[...nodes]; }
  reset() { this.wasReset=true; }
  click() { this.wasClicked=true; }
}
function createHarness({stored=null, failStorage=false}={}) {
  const elements=new Map();
  const ids=["backupStatus","tasks","events","resources","taskForm","eventForm","resourceForm","exportBtn","importFile","clearBtn"];
  for(const id of ids)elements.set(id,new Element(id));
  const store=new Map(); if(stored!==null)store.set("ifj-community-board-v1",stored);
  const localStorage={
    getItem(key){return store.get(key)??null;},
    setItem(key,value){if(failStorage)throw new Error("quota exceeded");store.set(key,value);},
    removeItem(key){store.delete(key);}
  };
  class FormDataMock { constructor(form){this.form=form;} entries(){return Object.entries(this.form.values||{});} }
  const context={
    document:{getElementById:id=>elements.get(id),createElement:tag=>new Element(tag)},
    localStorage, FormData:FormDataMock,
    Blob, URL, setTimeout, Date, Math,
    crypto:{randomUUID:()=>"test-id"},
    confirm:()=>true,
    console
  };
  runInNewContext(script,context);
  return {elements,store};
}

test("task submission persists a valid task and renders it",()=>{
  const {elements,store}=createHarness();
  const form=elements.get("taskForm");
  form.values={title:"Dapur solidaritas",category:"Logistik",owner:"Tim logistik",due:"2026-12-20",status:"todo",notes:"Siapkan bahan"};
  form.dispatch("submit");
  const saved=JSON.parse(store.get("ifj-community-board-v1"));
  assert.equal(saved.tasks.length,1);
  assert.equal(saved.tasks[0].title,"Dapur solidaritas");
  assert.match(elements.get("tasks").children[0].children[0].textContent,/Dapur solidaritas/);
  assert.equal(form.wasReset,true);
});

test("malformed imported backup is rejected without replacing existing state",async()=>{
  const initial=JSON.stringify({tasks:[],events:[],resources:[]});
  const {elements,store}=createHarness({stored:initial});
  const file={size:40,text:async()=>JSON.stringify({format:"ifj-community-board",version:1,data:{tasks:[{id:"x",title:"bad"}],events:[],resources:[]}})};
  const input=elements.get("importFile");input.files=[file];
  input.dispatch("change");
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(JSON.parse(store.get("ifj-community-board-v1")).tasks.length,0);
  assert.match(elements.get("backupStatus").textContent,/Impor gagal/);
  assert.equal(input.value,"");
});

test("storage quota failures are shown instead of silently pretending to save",()=>{
  const {elements,store}=createHarness({failStorage:true});
  const form=elements.get("taskForm");
  form.values={title:"Tugas",category:"Logistik",owner:"",due:"",status:"todo",notes:""};
  form.dispatch("submit");
  assert.equal(store.has("ifj-community-board-v1"),false);
  assert.match(elements.get("backupStatus").textContent,/Penyimpanan gagal/);
});
