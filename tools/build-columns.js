// node build-columns.js  -> writes column pages, list page, images, sitemap into the site folder
process.env.NODE_PATH="C:/Users/정민경/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules";require("module").Module._initPaths();
const sharp=require("sharp"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const ver=abs=>"?v="+crypto.createHash("md5").update(fs.readFileSync(abs)).digest("hex").slice(0,8); // 캐시 무효화: 파일 내용이 바뀌면 주소도 바뀜
const SITE="C:/Users/정민경/Downloads/08_웹앱_코드/스킬/mindbreath-site";
const BASE="https://mindbreathcompany.com";
const CATS=["기업 멘탈케어","브레스리딩","인요가","강사 이야기"];
const CAT_DESC={"기업 멘탈케어":"기업과 공공기관, 교육청에서 진행한 오피스 멘탈케어와 회복탄력성 마인드셋 교육 기록","브레스리딩":"책과 호흡을 함께 쓰는 브레스리딩(독서명상) 교육 기록","인요가":"느리게 움직이며 회복하는 인요가 이야기","강사 이야기":"박윤아 대표가 교육을 설계하는 방식과 활동 기록"};
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const cols=fs.readdirSync("columns").filter(f=>f.endsWith(".json")).map(f=>JSON.parse(fs.readFileSync("columns/"+f,"utf8")));
const FEATURED=(process.env.FEATURED||"").split(",").filter(Boolean);
// ordering: by category order, then by n
cols.sort((a,b)=>CATS.indexOf(a.category)-CATS.indexOf(b.category)||a.n.localeCompare(b.n));
fs.mkdirSync(path.join(SITE,"column"),{recursive:true});fs.mkdirSync(path.join(SITE,"img/column"),{recursive:true});

function head(title,desc,rel,ogImage,canonical,extra=""){return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="naver-site-verification" content="76180e00fd6f185df70c537e90571b4a165075fd" />
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | 마인드 브레스 컴퍼니</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title)} | 마인드 브레스 컴퍼니">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="${rel}img/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="${rel}img/favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="${rel}img/apple-touch-icon.png">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="${rel}style.css">
${extra}</head>
<body>

<header class="site-header">
  <div class="wrap">
    <a class="brand" href="${rel}index.html"><img src="${rel}img/logo.svg" alt="마인드 브레스 컴퍼니 MIND BREATH COMPANY" width="222" height="40"></a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav">메뉴</button>
    <nav class="nav" id="nav">
      <a href="${rel}index.html">홈</a>
      <a href="${rel}about.html">소개</a>
      <a href="${rel}business.html">기업·기관 교육</a>
      <a href="${rel}cases.html">사례</a>
      <a href="${rel}column.html" aria-current="page">칼럼</a>
      <a href="${rel}class.html">개인 클래스</a>
      <a class="cta" href="${rel}business.html#contact">교육 문의하기</a>
    </nav>
  </div>
</header>

<main>
`;}
function foot(rel,scripts=""){return `</main>

<footer class="site-footer">
  <div class="wrap">
    <div>
      <p><b>마인드브레스컴퍼니</b> · 대표 박윤아 · 사업자등록번호 344-24-02277</p>
      <p>서울특별시 강남구 언주로93길 32, 2층 b55호(역삼동) · 0502-1949-0702 · <a href="https://naver.me/FYrW4Ozr" target="_blank" rel="noopener">네이버 지도</a></p>
      <p>이메일 <a href="mailto:mindbreathcompany@gmail.com">mindbreathcompany@gmail.com</a> · <a href="https://talk.naver.com/ct/wvbsbq9" target="_blank" rel="noopener">네이버 톡톡</a></p>
      <p>© 2026 Mind Breath Company · <a href="${rel}privacy.html">개인정보처리방침</a></p>
    </div>
    <div>
      <p><a href="${rel}docs/mindbreath-corporate-training-brochure.pdf" target="_blank" rel="noopener">기업교육 소개서 (PDF)</a></p>
      <p><a href="https://www.instagram.com/mindbreathcompany_yoonah" target="_blank" rel="noopener">인스타그램</a></p>
      <p><a href="https://blog.naver.com/mindhug_love" target="_blank" rel="noopener">네이버 블로그</a></p>
      <p><a href="https://www.youtube.com/@mindbreathcompany_yoonah" target="_blank" rel="noopener">유튜브</a></p>
    </div>
  </div>
</footer>

<script>
(function(){var b=document.querySelector('.nav-toggle'),n=document.getElementById('nav');if(!b||!n)return;b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false');});})();
</script>
${scripts}</body>
</html>
`;}

(async()=>{
 // 1) images
 for(const c of cols){
  c.imgs=[];let i=0;
  for(const b of c.body){ if(b.type!=="img") continue; i++;
   const src=path.join("blog",c.n,"word/media",b.file);
   const out=`img/column/${c.slug}-${i}.jpg`;const abs=path.join(SITE,out);
   if(!fs.existsSync(abs)){await sharp(src).rotate().resize({width:1200,withoutEnlargement:true}).jpeg({quality:80,mozjpeg:true}).toFile(abs);}
   const m=await sharp(abs).metadata();b.out=out;b.v=ver(abs);b.w=m.width;b.h=m.height;c.imgs.push(b);
   if(i===1){const t=`img/column/${c.slug}-t.jpg`;const tabs=path.join(SITE,t);
     if(!fs.existsSync(tabs)){const pos=b.thumbPos||c.thumbPos||"attention";await sharp(src).rotate().resize(640,480,{fit:"cover",position:pos}).jpeg({quality:78,mozjpeg:true}).toFile(tabs);}
     c.thumb=t;c.thumbV=ver(tabs);}
  }
 }
 // 2) article pages
 for(let k=0;k<cols.length;k++){const c=cols[k];
  const url=`${BASE}/column/${c.slug}.html`;
  const og=c.imgs[0]?`${BASE}/${c.imgs[0].out}`:`${BASE}/img/og-b.png`;
  const ld={"@context":"https://schema.org","@type":"BlogPosting","headline":c.title,"description":c.summary,"image":og,"author":{"@type":"Person","name":"박윤아"},"publisher":{"@type":"Organization","name":"마인드 브레스 컴퍼니"},"mainEntityOfPage":url,"inLanguage":"ko"};
  let body="";
  for(const b of c.body){
   if(b.type==="img") body+=`<figure class="figure"><img src="../${b.out}${b.v}" alt="${esc(b.alt)}" width="${b.w}" height="${b.h}" loading="lazy">${b.caption?`<figcaption>${esc(b.caption)}</figcaption>`:""}</figure>\n`;
   else if(b.type==="h2") body+=`<h2>${esc(b.text)}</h2>\n`;
   else if(b.type==="p") body+=`<p>${esc(b.text)}</p>\n`;
   else if(b.type==="ul") body+=`<ul>${b.items.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>\n`;
   else if(b.type==="quote") body+=`<div class="eyebrow">참가자의 말</div><ul class="quotes">${b.items.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>\n`;
   else if(b.type==="faq") body+=`<div class="faq">${b.items.map(i=>`<details><summary>${esc(i.q)}</summary><p>${esc(i.a)}</p></details>`).join("")}</div>\n`;
  }
  const meta=Object.entries(c.meta||{}).map(([k,v])=>`<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("\n      ");
  const same=cols.filter(x=>x.category===c.category);const si=same.indexOf(c);
  const prev=same[(si-1+same.length)%same.length],next=same[(si+1)%same.length];
  const nav=same.length>1?`<nav class="article-nav" aria-label="같은 주제의 다른 칼럼">
      <a href="${prev.slug}.html"><span>이전 칼럼</span><b>${esc(prev.title)}</b></a>
      <a href="${next.slug}.html"><span>다음 칼럼</span><b>${esc(next.title)}</b></a>
    </nav>`:"";
  const cta=c.cta==="class"
   ?`<section class="cta-band"><div class="wrap"><h2>인요가는 개인 레슨과 소그룹 수업으로도 진행합니다</h2><p>편한 옷만 입고 오시면 됩니다. 일정과 가격은 문의 주시면 안내드립니다.</p><a class="btn" href="../class.html">개인 클래스 보기</a></div></section>`
   :`<section class="cta-band"><div class="wrap"><h2>우리 조직에 맞는 구성안을 먼저 받아보세요</h2><p>대상과 인원, 시간, 장소를 알려주시면 이 사례처럼 비중을 다시 짠 제안서를 보내드립니다.</p><a class="btn" href="../business.html#contact">교육 문의하기</a></div></section>`;
  const html=head(c.title,c.summary,"../",og,url,`<script type="application/ld+json">${JSON.stringify(ld)}</script>\n`)+
`<article class="article">
<section class="section">
  <div class="wrap">
    <div class="eyebrow"><a href="../column.html#${encodeURIComponent(c.category)}">${esc(c.category)}</a></div>
    <h1>${esc(c.title)}</h1>
    <p class="sub">${esc(c.subtitle)}</p>
    <p class="lead">${esc(c.lead)}</p>
    ${meta?`<div class="case-meta">
      ${meta}
    </div>`:""}
    <div class="prose">
${body}    <p class="closing">${esc(c.closing)}</p>
    </div>
    ${nav}
  </div>
</section>
</article>
${cta}
`+foot("../");
  fs.writeFileSync(path.join(SITE,"column",c.slug+".html"),html);
 }
 // 3) list page
 const items=cols.map(c=>`    <article class="col-item${c.thumb?"":" no-thumb"}" data-cat="${esc(c.category)}">
${c.thumb?`      <a class="thumb" href="column/${c.slug}.html" tabindex="-1" aria-hidden="true"><img src="${c.thumb}${c.thumbV}" alt="" width="640" height="480" loading="lazy"></a>`:""}
      <div>
        <div class="cat">${esc(c.category)}</div>
        <h2><a href="column/${c.slug}.html">${esc(c.title)}</a></h2>
        <p>${esc(c.summary)}</p>
        <div class="sub">${esc(c.subtitle)}</div>
      </div>
    </article>`).join("\n");
 const counts=CATS.map(k=>[k,cols.filter(c=>c.category===k).length]);
 const list=head("칼럼","기업과 기관, 도서관과 교육청에서 진행한 멘탈케어 교육을 강사가 직접 기록한 칼럼 "+cols.length+"편.","",`${BASE}/img/og-b.png`,`${BASE}/column.html`)+
`<section class="section">
  <div class="wrap">
    <div class="eyebrow">Column</div>
    <h1 style="font-size:clamp(1.6rem,3.4vw,2.4rem)">현장에서 쓴 기록</h1>
    <p class="intro">기업과 공공기관, 교육청과 도서관에서 진행한 교육을 강사가 직접 기록했습니다. 담당자가 읽고 우리 조직에 어떻게 들어올지 가늠할 수 있도록 설계 이유와 현장, 참가자의 말을 남깁니다.</p>
    <div class="col-filter" role="tablist" aria-label="칼럼 분류">
      <button type="button" role="tab" aria-selected="true" data-cat="">전체 <span>${cols.length}</span></button>
${counts.map(([k,n])=>`      <button type="button" role="tab" aria-selected="false" data-cat="${esc(k)}">${esc(k)} <span>${n}</span></button>`).join("\n")}
    </div>
    <div class="col-list" id="col-list">
${items}
    </div>
  </div>
</section>
<script>
(function(){var tabs=document.querySelectorAll('.col-filter [role=tab]'),items=document.querySelectorAll('.col-item');
function apply(cat){tabs.forEach(function(t){t.setAttribute('aria-selected',t.dataset.cat===cat?'true':'false')});items.forEach(function(it){it.hidden=!!cat&&it.dataset.cat!==cat});}
tabs.forEach(function(t){t.addEventListener('click',function(){apply(t.dataset.cat);history.replaceState(null,'',t.dataset.cat?'#'+encodeURIComponent(t.dataset.cat):location.pathname);});});
var h=decodeURIComponent(location.hash.slice(1));if(h&&[].some.call(tabs,function(t){return t.dataset.cat===h}))apply(h);})();
</script>
`+foot("",`<script src="motion.js" defer></script>
`);
 fs.writeFileSync(path.join(SITE,"column.html"),list);
 // 4) sitemap
 const today=new Date().toISOString().slice(0,10);
 const urls=["", "about.html","business.html","class.html","cases.html","column.html","privacy.html"].map(u=>`${BASE}/${u}`).concat(cols.map(c=>`${BASE}/column/${c.slug}.html`));
 fs.writeFileSync(path.join(SITE,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>\n`);
 // 5) home featured snippet (written to a file; inserted separately)
 const feat=(FEATURED.length?FEATURED.map(s=>cols.find(c=>c.slug===s)).filter(Boolean):cols.slice(0,3)).slice(0,3);
 fs.writeFileSync("home-column-section.html",`<section class="section" id="column">
  <div class="wrap">
    <div class="ig-head">
      <div><div class="eyebrow">Column</div><h2>현장에서 쓴 기록</h2></div>
      <a class="btn ghost" href="column.html">칼럼 ${cols.length}편 보기</a>
    </div>
    <div class="grid-3 col-feature">
${feat.map(c=>`      <a class="col" href="column/${c.slug}.html">${c.thumb?`<img src="${c.thumb}${c.thumbV}" alt="" width="640" height="480" loading="lazy">`:""}<div class="cat">${esc(c.category)}</div><h3>${esc(c.title)}</h3><p>${esc(c.summary)}</p></a>`).join("\n")}
    </div>
  </div>
</section>`);
 console.log("built",cols.length,"columns;",cols.reduce((s,c)=>s+c.imgs.length,0),"images");
 fs.writeFileSync("built-index.json",JSON.stringify(cols.map(c=>({n:c.n,slug:c.slug,category:c.category,title:c.title,imgs:c.imgs.length})),null,1));
})().catch(e=>{console.error(e);process.exit(1);});
