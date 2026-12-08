/* 스크롤 모션 모음
   1. 섹션 등장(reveal): .section .wrap 안의 블록이 아래에서 살짝 올라오며 나타난다
   2. 수치 카드 스태킹: .stats[data-stack] (홈·기업 교육)
   3. 후기 가로 스크롤: [data-hscroll] 섹션을 고정해 두고, 세로 스크롤을 가로 이동으로 바꾼다 (데스크톱만)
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

  /* 2. 스태킹 */
  var stacks=Array.prototype.slice.call(document.querySelectorAll(".stats[data-stack]"));
  watch(stacks,.35,null,function(s){s.classList.add("in");});

  /* 4. 마커 */
  var marks=Array.prototype.slice.call(document.querySelectorAll("mark.hl"));
  watch(marks,.6,null,function(m){m.classList.add("in");});

  /* 3. 가로 스크롤 */
  var hs=document.querySelector("[data-hscroll]");
  if(hs&&!reduce&&window.matchMedia("(min-width:821px)").matches){
    var pin=hs.querySelector(".hscroll-pin"),track=hs.querySelector(".hscroll-track");
    if(pin&&track){
      hs.classList.add("js");
      var max=0,start=0,len=0,RATIO=.85,raf=0;
      function measure(){
        var tw=track.scrollWidth,vw=document.documentElement.clientWidth;
        max=Math.max(0,tw-vw);
        hs.style.height=(pin.offsetHeight+Math.round(max*RATIO))+"px";
        start=hs.getBoundingClientRect().top+window.scrollY;
        len=hs.offsetHeight-pin.offsetHeight;
        raf=0;tick();
      }
      function tick(){
        var p=len>0?Math.min(1,Math.max(0,(window.scrollY-start)/len)):0;
        track.style.transform="translate3d("+(-p*max).toFixed(1)+"px,0,0)";
      }
      window.addEventListener("scroll",function(){if(!raf)raf=requestAnimationFrame(function(){raf=0;tick();});},{passive:true});
      window.addEventListener("resize",measure);
      window.addEventListener("load",measure);
      if("ResizeObserver" in window)new ResizeObserver(function(){measure();}).observe(track);
      measure();
    }
  }
})();
