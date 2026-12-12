import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { webcrypto } from "node:crypto";

const html=await readFile(new URL("../public/community/intelligence.html",import.meta.url),"utf8");
const script=html.split("<script>").at(-1)?.split("</script>")[0];
assert.ok(script);

class Element {
 constructor(id=""){this.id=id;this.value="";this.files=[];this.textContent="";this.listeners={};this.dataset={};this.attributes={};this.classList={toggle(){}};}
 addEventListener(type,fn){(this.listeners[type] ||= []).push(fn);}
 dispatch(type,event={}){for(const fn of this.listeners[type]||[])fn({preventDefault(){},currentTarget:this,target:this,...event});}
 setAttribute(name,value){this.attributes[name]=value;}
}
function harness(){
 const ids=["docType","person","issue","events","request","draftOutput","timelineInput","timelineOutput","classifyInput","classifyOutput","hashFile","hashOutput","makeDraft","sortTimeline","classifyBtn","hashBtn"];
 const elements=new Map(ids.map(id=>[id,new Element(id)]));
 const tabs=["draft","timeline","classify","hash"].map(data=>{const e=new Element();e.dataset.tab=data;return e;});
 const panels=["draft","timeline","classify","hash"].map(id=>{const e=new Element(id);e.id=id;return e;});
 const document={
  querySelector:s=>elements.get(s.slice(1)),
  querySelectorAll:s=>s==="[data-tab]"?tabs:panels
 };
 runInNewContext(script,{document,crypto:webcrypto,Uint8Array,Date,Number,String,Math});
 return {elements,tabs,panels};
}

test("chronology sorts valid dates and flags impossible calendar dates",()=>{
 const {elements}=harness();
 elements.get("timelineInput").value="2026-02-31 | Invalid date\n2026-03-02 | Later event\n2026-01-05 | Earlier event";
 elements.get("sortTimeline").dispatch("click");
 const out=elements.get("timelineOutput").textContent;
 assert.ok(out.indexOf("Earlier event")<out.indexOf("Later event"));
 assert.match(out,/2026-02-31 \| Invalid date/);
});

test("rule classifier returns a cautious category suggestion",()=>{
 const {elements}=harness();
 elements.get("classifyInput").value="Warga menerima pemberitahuan penggusuran dan relokasi.";
 elements.get("classifyBtn").dispatch("click");
 assert.match(elements.get("classifyOutput").textContent,/Penggusuran/);
 assert.match(elements.get("classifyOutput").textContent,/perlu diperiksa manusia/);
});

test("draft builder refuses incomplete input and produces a structured draft",()=>{
 const {elements}=harness();
 elements.get("makeDraft").dispatch("click");
 assert.match(elements.get("draftOutput").textContent,/Lengkapi/);
 elements.get("issue").value="Sengketa upah pekerja";
 elements.get("events").value="Pemberitahuan diterima pada 2026-01-01";
 elements.get("request").value="Mohon dilakukan pemeriksaan";
 elements.get("makeDraft").dispatch("click");
 assert.match(elements.get("draftOutput").textContent,/I\. POKOK PERSOALAN/);
 assert.match(elements.get("draftOutput").textContent,/Periksa identitas/);
});
