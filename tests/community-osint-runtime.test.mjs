import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { webcrypto } from "node:crypto";

const html=await readFile(new URL("../public/community/osint-recon.html",import.meta.url),"utf8");
const script=html.split("<script>").at(-1)?.split("</script>")[0];
assert.ok(script);

class Element {
 constructor(tagName="div"){this.tagName=tagName;this.value="";this.files=[];this.textContent="";this.children=[];this.listeners={};}
 addEventListener(type,fn){(this.listeners[type] ||= []).push(fn);}
 async dispatch(type,event={}){for(const fn of this.listeners[type]||[])await fn({preventDefault(){},currentTarget:this,target:this,...event});}
 replaceChildren(...nodes){this.children=[...nodes];}
 append(...nodes){this.children.push(...nodes);}
}
function harness(){
 const selectors=["#fileInput","#fileOutput","#analyzeFile","#queryInput","#searchOutput","#sourceLinks","#buildSearch"];
 const elements=new Map(selectors.map(s=>[s,new Element()]));
 runInNewContext(script,{document:{querySelector:s=>elements.get(s),createElement:tag=>new Element(tag)},crypto:webcrypto,Uint8Array,URL,encodeURIComponent});
 return elements;
}

test("OSINT computes a local SHA-256 without uploading the selected file",async()=>{
 const elements=harness(),file={name:"sample.bin",size:3,type:"application/octet-stream",arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer};
 elements.get("#fileInput").files=[file];
 await elements.get("#analyzeFile").dispatch("click");
 assert.match(elements.get("#fileOutput").textContent,/SHA-256: [a-f0-9]{64}/);
 assert.match(elements.get("#fileOutput").textContent,/bukan membuktikan sumber/);
});

test("OSINT refuses files over its size limit before reading them",async()=>{
 const elements=harness(),file={name:"large.bin",size:26*1024*1024,type:"application/octet-stream",arrayBuffer:async()=>{throw new Error("must not read");}};
 elements.get("#fileInput").files=[file];
 await elements.get("#analyzeFile").dispatch("click");
 assert.match(elements.get("#fileOutput").textContent,/melebihi batas 25 MB/);
});

test("OSINT rejects malformed IPv6 and builds safe links for valid IPv6",async()=>{
 const elements=harness();
 elements.get("#queryInput").value="::::";
 await elements.get("#buildSearch").dispatch("click");
 assert.match(elements.get("#searchOutput").textContent,/Format tidak dikenali/);
 elements.get("#queryInput").value="2001:db8::1";
 await elements.get("#buildSearch").dispatch("click");
 assert.match(elements.get("#searchOutput").textContent,/alamat IP/);
 assert.equal(elements.get("#sourceLinks").children.length,4);
 for(const card of elements.get("#sourceLinks").children){
  const link=card.children.find(x=>x.tagName==="a");
  assert.ok(link);\n  assert.equal(link.rel,"noopener noreferrer");
 }
});
