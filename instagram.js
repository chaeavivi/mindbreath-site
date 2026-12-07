/* 인스타그램 최신 게시물 — Behold JSON 피드(https://behold.so)
   섹션의 data-feed 에 피드 ID가 있을 때만 동작. 하루 단위로 localStorage 캐시해 요청 수를 아낀다. */
(function () {
  var sec = document.getElementById('instagram');
  if (!sec) return;
  var feedId = (sec.getAttribute('data-feed') || '').trim();
  if (!feedId) return;
  var grid = sec.querySelector('.ig-grid');
  var max = parseInt(sec.getAttribute('data-max') || '6', 10);
  var KEY = 'ig-feed:' + feedId, TTL = 12 * 60 * 60 * 1000;

  function render(data) {
    var posts = Array.isArray(data) ? data : (data && data.posts) || [];
    posts = posts.slice(0, max);
    if (!posts.length) return;
    grid.innerHTML = '';
    posts.forEach(function (p) {
      var s = p.sizes || {};
      var img = (s.medium && s.medium.mediaUrl) || (s.small && s.small.mediaUrl) || p.thumbnailUrl || p.mediaUrl;
      if (!img) return;
      var a = document.createElement('a');
      a.href = p.permalink; a.target = '_blank'; a.rel = 'noopener';
      a.className = 'ig-item' + (p.mediaType === 'VIDEO' ? ' is-video' : '') + (p.mediaType === 'CAROUSEL_ALBUM' ? ' is-album' : '');
      var im = document.createElement('img');
      im.src = img; im.loading = 'lazy'; im.width = 400; im.height = 400;
      im.alt = (p.altText || p.prunedCaption || p.caption || '인스타그램 게시물').slice(0, 120);
      a.appendChild(im);
      grid.appendChild(a);
    });
    if (grid.children.length) sec.hidden = false;
  }

  try {
    var c = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (c && Date.now() - c.t < TTL) { render(c.d); return; }
  } catch (e) {}

  fetch('https://feeds.behold.so/' + feedId)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      render(d);
      try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
    })
    .catch(function () { /* 피드가 멈춰 있으면 섹션을 숨긴 채 둔다 */ });
})();
