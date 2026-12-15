import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const html=await readFile(new URL("../public/community/kotak-alat.html",import.meta.url),"utf8");
const script=html.split("<script>").at(-1)?.split("</script>")[0];
assert.ok(script);

class Element {
 constructor(text=""){this.value="";this.innerText=text;this.hidden=false;this.listeners={};}
 addEventListener(type,fn){(this.listeners[type] ||= []).push(fn);}
 dispatch(type){for(const fn of this.listeners[type]||[])fn({});}
}
test("tool directory search filters cards and hides empty sections",()=>{
 const search=new Element(),a=new Element("Docassemble platform"),b=new Element("Uwazi human rights archive");
 const first=new Element(),second=new Element();
 first.querySelectorAll=()=>[a];second.querySelectorAll=()=>[b];
 const document={getElementById:id=>id==="search"?search:null,querySelectorAll:selector=>selector===".tool"?[a,b]:[first,second]};
 runInNewContext(script,{document});
 search.value="uwazi";search.dispatch("input");
 assert.equal(a.hidden,true);
 assert.equal(b.hidden,false);
 assert.equal(first.hidden,true);
 assert.equal(second.hidden,false);
 search.value="";search.dispatch("input");
 assert.equal(a.hidden,false);
 assert.equal(b.hidden,false);
 assert.equal(first.hidden,false);
 assert.equal(second.hidden,false);
});
