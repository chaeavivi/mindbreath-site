/* 스크롤 모션 모음
   1. 섹션 등장(reveal): .section .wrap 안의 블록이 아래에서 살짝 올라오며 나타난다
   2. 수치 카드 스태킹: .stats[data-stack] (홈·기업 교육)
   3. 후기 자동 가로 스크롤: 카드가 끝없이 천천히 왼쪽으로 흐른다 (마우스·손가락을 대면 멈춤)
   4. 마커 하이라이트: mark.hl 이 보이면 형광펜이 왼쪽에서 오른쪽으로 그어진다
   prefers-reduced-motion 이면 1·3은 끄고 2·4는 결과만 보여 준다 */
(function(){
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO="IntersectionObserver" in window;
  var root=document.documentElement;
  if(!reduce&&hasIO)root.classList.add("motion");

  function watch(els,threshold,margin,fn){
    if(!hasIO||reduce){els.forEach(function(e){fn(e);});return;}
    var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fn(e.target);o.unobserve(e.target);}});},{threshold:threshold,rootMargin:margin||"0px"});
    els.forEach(function(e){o.observe(e);});
  }

  /* 1. 등장 */
  if(!reduce&&hasIO){
    var grids=".grid-2,.grid-3,.reviews,.col-feature,.flow,.steps";
    var targets=[];
    document.querySelectorAll(".section .wrap").forEach(function(w){
      var kids=w.matches(grids)?w.children:w.children;
      Array.prototype.forEach.call(kids,function(k){
        if(k.tagName==="SCRIPT"||k.hasAttribute("data-stack")||k.classList.contains("hscroll-track"))return;
        if(k.matches(grids)){Array.prototype.forEach.call(k.children,function(c){targets.push(c);});}
        else targets.push(k);
      });
    });
    var byParent=new Map();
    targets.forEach(function(t){
      var n=byParent.get(t.parentNode)||0;byParent.set(t.parentNode,n+1);
      t.classList.add("reveal");
      if(n>0)t.style.transitionDelay=Math.min(n*70,420)+"ms";
    });
    watch(targets,.12,"0px 0px -6% 0px",function(t){t.classList.add("in");});
  }

  /* 5. 스크롤 유도 화살표: 조금만 내리면 사라진다 */
  var cue=document.querySelector(".scroll-cue");
  if(cue){
    var hideCue=function(){if(window.scrollY>60){cue.classList.add("gone");window.removeEventListener("scroll",hideCue);}};
    window.addEventListener("scroll",hideCue,{passive:true});hideCue();
  }

  /* 6. 연혁 타임라인: 표가 화면을 지나는 만큼 왼쪽 세로선이 황갈색으로 이어지고, 지나간 연도의 점이 켜진다 */
  var tl=document.querySelector("[data-timeline]");
  if(tl&&!reduce){
    var rows=tl.querySelectorAll("tr"),tlRaf=0;
    var tlTick=function(){
      tlRaf=0;var r=tl.getBoundingClientRect(),y=window.innerHeight*.72;
      var p=Math.min(1,Math.max(0,(y-r.top)/r.height));
      tl.style.setProperty("--p",p.toFixed(3));
      rows.forEach(function(row){row.classList.toggle("on",row.getBoundingClientRect().top+24<=y);});
    };
    window.addEventListener("scroll",function(){if(!tlRaf)tlRaf=requestAnimationFrame(tlTick);},{passive:true});
    window.addEventListener("resize",tlTick);tlTick();
  }

  /* 2. 스태킹 */
  var stacks=Array.prototype.slice.call(document.querySelectorAll(".stats[data-stack]"));
  watch(stacks,.35,null,function(s){s.classList.add("in");});

  /* 4. 마커 */
  var marks=Array.prototype.slice.call(document.querySelectorAll("mark.hl"));
  watch(marks,.6,null,function(m){m.classList.add("in");});

  /* 3-1. 후기, 모바일(820px 이하): 한 장씩 넘기는 슬라이드. 점·카운터·화살표를 붙이고 3초마다 자동으로 넘긴다.
     손을 대거나 버튼을 누르면 멈췄다가 5초 뒤 다시 흐른다. 마지막 장 다음은 첫 장으로. reduced-motion이면 자동 넘김 없음 */
  var track=document.querySelector("[data-hscroll] .hscroll-track");
  var mobile=window.matchMedia("(max-width:820px)").matches;
  if(track&&mobile){
    var slides=Array.prototype.slice.call(track.children),N=slides.length,cur=0,timer=0,resume=0;
    var nav=document.createElement("div");nav.className="hs-nav";
    nav.innerHTML='<div class="hs-dots" aria-hidden="true">'+slides.map(function(){return "<i></i>";}).join("")+'</div><div class="hs-cnt"><b>1</b> / '+N+'</div><div class="hs-arrows"><button type="button" aria-label="이전 후기">←</button><button type="button" aria-label="다음 후기">→</button></div>';
    track.parentNode.insertBefore(nav,track.nextSibling);
    var dots=nav.querySelectorAll(".hs-dots i"),cnt=nav.querySelector(".hs-cnt b"),btns=nav.querySelectorAll("button");
    function paint(){dots.forEach(function(d,i){d.classList.toggle("on",i===cur);});cnt.textContent=cur+1;}
    function pad(){return parseFloat(getComputedStyle(track).paddingLeft)||0;}
    function go(i,instant){cur=(i+N)%N;track.scrollTo({left:slides[cur].offsetLeft-pad(),behavior:instant?"auto":"smooth"});paint();}
    function nearest(){var x=track.scrollLeft+pad(),best=0,bd=1e9;slides.forEach(function(sl,i){var d=Math.abs(sl.offsetLeft-x);if(d<bd){bd=d;best=i;}});return best;}
    var sRaf=0;track.addEventListener("scroll",function(){if(sRaf)return;sRaf=requestAnimationFrame(function(){sRaf=0;var n=nearest();if(n!==cur){cur=n;paint();}});},{passive:true});
    function start(){if(reduce)return;stop();timer=setInterval(function(){go(cur+1);},3000);}
    function stop(){clearInterval(timer);timer=0;}
    function hold(){stop();clearTimeout(resume);resume=setTimeout(start,5000);}
    btns[0].addEventListener("click",function(){go(cur-1);hold();});
    btns[1].addEventListener("click",function(){go(cur+1);hold();});
    track.addEventListener("touchstart",hold,{passive:true});
    track.addEventListener("pointerdown",hold,{passive:true});
    document.addEventListener("visibilitychange",function(){document.hidden?stop():start();});
    paint();start();
  }

  /* 3-2. 후기, PC: 카드를 한 벌 복제해 끝없이 천천히 왼쪽으로 흐른다. 마우스를 올리거나 손가락을 대면 멈춘다 */
  if(track&&!mobile&&!reduce){
    var cards=Array.prototype.slice.call(track.children);
    cards.forEach(function(c){var k=c.cloneNode(true);k.setAttribute("aria-hidden","true");track.appendChild(k);});
    track.classList.add("marquee");
    var SPEED=38; /* px/s */
    function speed(){
      var half=(track.scrollWidth-parseFloat(getComputedStyle(track).gap||24))/2;
      track.style.animationDuration=Math.round(half/SPEED)+"s";
    }
    speed();window.addEventListener("resize",speed);window.addEventListener("load",speed);
    var hold;
    track.addEventListener("touchstart",function(){clearTimeout(hold);track.classList.add("hold");},{passive:true});
    track.addEventListener("touchend",function(){hold=setTimeout(function(){track.classList.remove("hold");},1500);},{passive:true});
  }
})();
