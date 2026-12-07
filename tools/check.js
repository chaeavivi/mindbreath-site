// node check.js <n> [<n>...]  -> validates columns/<n>.json
const fs=require("fs"),path=require("path");
const all=fs.readdirSync("columns").filter(f=>f.endsWith(".json")).map(f=>{try{return JSON.parse(fs.readFileSync("columns/"+f,"utf8"));}catch(e){return {n:f,bad:e.message};}});
const args=process.argv.slice(2);let fail=0;
for(const n of args){
 const j=all.find(x=>x.n===n);if(!j){console.log(n,"MISSING columns/"+n+".json");fail++;continue;}
 if(j.bad){console.log(n,"JSON PARSE ERROR",j.bad);fail++;continue;}
 const errs=[];
 for(const k of ["slug","category","title","subtitle","summary","meta","lead","body","closing","cta"]) if(j[k]===undefined) errs.push("missing "+k);
 if(!/^[a-z0-9-]{3,40}$/.test(j.slug||"")) errs.push("bad slug");
 if(!["기업 멘탈케어","브레스리딩","인요가","강사 이야기"].includes(j.category)) errs.push("bad category");
 if(all.filter(x=>x.slug===j.slug).length>1) errs.push("slug duplicate");
 const tl=(j.title||"").length; if(tl<12||tl>40) errs.push("title length "+tl);
 const texts=[j.lead,j.closing,j.title,j.subtitle,j.summary];
 let imgs=0;
 for(const b of j.body||[]){
  if(b.type==="img"){imgs++;const p=path.join("blog",n,"word/media",b.file);if(!fs.existsSync(p))errs.push("img not found "+b.file);texts.push(b.alt,b.caption);}
  else if(b.type==="h2"||b.type==="p") texts.push(b.text);
  else if(b.type==="ul"||b.type==="quote") texts.push(...(b.items||[]));
  else if(b.type==="faq") for(const q of b.items||[]) texts.push(q.q,q.a);
  else errs.push("unknown block "+b.type);
 }
 const t=texts.filter(Boolean).join("\n");
 for(const w of ["힐링","마음챙김","미소 명상","일터","!","—","–","마근쌤","출처 입력","050-","netlify","kakao","instagram","#"]) if(t.includes(w)) errs.push("forbidden: "+w);
 if(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(t)) errs.push("emoji");
 if(/<[a-z]+>/i.test(t)) errs.push("html tag in text");
 const bodyChars=[j.lead,...(j.body||[]).flatMap(b=>b.text||(b.items||[]).map(i=>i.q?i.q+i.a:i)),j.closing].filter(Boolean).join("").length;
 if(bodyChars<850||bodyChars>1800) errs.push("body chars "+bodyChars+" (want 1100~1700, min 850)");
 if(imgs>3) errs.push("too many imgs "+imgs);
 console.log(n, errs.length?"FAIL: "+errs.join("; "):`OK (${bodyChars} chars, ${imgs} imgs, ${j.category}, ${j.slug})`);
 if(errs.length) fail++;
}
process.exit(fail?1:0);
