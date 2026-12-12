import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const html=await readFile(new URL("../public/community/index.html",import.meta.url),"utf8");
const script=html.split("<script>").at(-1)?.split("</script>")[0];
assert.ok(script);

class Element {
 constructor(id=""){this.id=id;this.value="";this.textContent="";this.children=[];this.listeners={};this.values={};}
 addEventListener(type,fn){(this.listeners[type] ||= []).push(fn);}
 dispatch(type){for(const fn of this.listeners[type]||[])fn({preventDefault(){},currentTarget:this,target:this});}
 replaceChildren(...nodes){this.children=[...nodes];}
 append(...nodes){this.children.push(...nodes);}
 select(){this.selected=true;}
}
function harness(){
 const ids=["reportForm","reportResult","trackForm","trackResult","docForm","docOutput","copyDoc","articles","institutions"];
 const elements=new Map(ids.map(id=>[id,new Element(id)]));
 class FormDataMock{constructor(form){this.form=form;}entries(){return Object.entries(this.form.values);}}
 const document={querySelector:s=>elements.get(s.slice(1)),createElement:tag=>new Element(tag)};
 runInNewContext(script,{document,FormData:FormDataMock,fetch:async()=>({ok:true,json:async()=>({articles:[],institutions:[]})}),navigator:{clipboard:{writeText:async()=>{}}},alert(){}});
 return elements;
}

test("document workshop creates a structured draft from form values",()=>{
 const elements=harness(),form=elements.get("docForm");
 form.values={type:"Kronologi Peristiwa",issue:"Sengketa upah",events:"Pekerja menerima surat pada 2026-01-01",request:"Mohon pemeriksaan"};
 form.dispatch("submit");
 assert.match(elements.get("docOutput").value,/I\. POKOK PERSOALAN/);
 assert.match(elements.get("docOutput").value,/II\. URAIAN/);
 assert.match(elements.get("docOutput").value,/III\. TUJUAN DAN PERMOHONAN/);
});

test("complaint and tracking demo forms clearly refuse to send data",()=>{
 const elements=harness();
 elements.get("reportForm").dispatch("submit");
 elements.get("trackForm").dispatch("submit");
 assert.match(elements.get("reportResult").textContent,/belum aktif/);
 assert.match(elements.get("trackResult").textContent,/belum aktif/);
});
