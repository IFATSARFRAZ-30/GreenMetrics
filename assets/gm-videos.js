/* Articles page: compact videos strip, slides right to left and loops. Edit VIDEOS to change titles or add videos. */
(function () {
  var VIDEOS = [
    { id: 'SVetNKQB8DA', start: 2 },
    { id: 'urWagJhYK3c' },
    { id: '6SmeDbgeSOs', start: 2 }
  ];
  var CHANNEL = 'https://www.youtube.com/@GreenMetrics100';
  var d = document, root = d.getElementById('videos'); if (!root) return;
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.className = 'vs'; root.innerHTML = '';
  root.innerHTML = '<div class="vs-head"><h2>Videos from the GreenMetrics channel</h2><a href="' + CHANNEL + '" target="_blank" rel="noopener">Subscribe on YouTube &rarr;</a></div>' +
    '<div class="vs-marq" tabindex="0" role="region" aria-label="Videos. Slides automatically; use the buttons, arrow keys or swipe to move."><div class="vs-track"></div></div>' +
    '<div class="vs-ctl"><button type="button" class="vs-prev" aria-label="Previous">&lsaquo;</button><button type="button" class="vs-pp" aria-label="Pause" aria-pressed="false">&#10074;&#10074;</button><button type="button" class="vs-next" aria-label="Next">&rsaquo;</button></div>';
  var marq = root.querySelector('.vs-marq'), track = root.querySelector('.vs-track');
  VIDEOS.forEach(function (v) {
    var c = d.createElement('div'); c.className = 'vs-card';
    c.innerHTML = '<div class="vs-vid"><button type="button" class="vs-play" data-yt="' + v.id + '"' + (v.start ? ' data-start="' + v.start + '"' : '') + ' aria-label="Play video"><img alt="" loading="lazy" draggable="false" src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg"><span class="pb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg></span></button></div><p class="vs-cap" data-yt="' + v.id + '">Watch on YouTube</p>';
    var im = c.querySelector('img'); im.onerror = function () { im.style.display = 'none'; };
    track.appendChild(c);
  });
  /* real titles come straight from YouTube when the page loads */
  var titles = {};
  function applyTitles() { [].slice.call(root.querySelectorAll('.vs-cap')).forEach(function (c) { var t = titles[c.getAttribute('data-yt')]; if (t) { c.textContent = t; c.title = t; } }); }
  function loadTitle(v) {
    var u = encodeURIComponent('https://www.youtube.com/watch?v=' + v.id);
    function done(j) { if (j && j.title) { titles[v.id] = j.title; applyTitles(); try { sessionStorage.setItem('gmyt_' + v.id, j.title); } catch (e) {} return true; } return false; }
    try { var c = sessionStorage.getItem('gmyt_' + v.id); if (c) { titles[v.id] = c; applyTitles(); return; } } catch (e) {}
    fetch('https://www.youtube.com/oembed?format=json&url=' + u).then(function (r) { return r.json(); }).then(function (j) { if (!done(j)) throw 0; })
      .catch(function () { return fetch('https://noembed.com/embed?url=' + u).then(function (r) { return r.json(); }).then(done); }).catch(function () {});
  }
  var originals = [].slice.call(track.children), setW = 0, last = null, held = rm, hov = false, foc = false, vis = true, playing = false, drag = null;
  function wrap() { if (marq.scrollLeft >= setW * 2) marq.scrollLeft -= setW; else if (marq.scrollLeft <= 0) marq.scrollLeft += setW; }
  function build() {
    [].slice.call(track.querySelectorAll('.vs-clone')).forEach(function (c) { c.remove(); });
    setW = track.scrollWidth + parseFloat(getComputedStyle(track).columnGap || 16) - 2 * parseFloat(getComputedStyle(track).paddingLeft || 0);
    var copies = Math.max(2, Math.ceil(marq.clientWidth / setW) + 2);
    for (var k = 0; k < copies; k++) originals.forEach(function (o) {
      var cl = o.cloneNode(true); cl.classList.add('vs-clone'); cl.setAttribute('aria-hidden', 'true');
      [].slice.call(cl.querySelectorAll('button,a')).forEach(function (x) { x.tabIndex = -1; }); track.appendChild(cl);
    });
    marq.scrollLeft = setW; applyTitles();
  }
  function tick(t) {
    if (last === null) last = t; var dt = Math.min(64, t - last); last = t;
    if (!held && !hov && !foc && vis && !playing && !drag && !d.hidden) { marq.scrollLeft += 38 * dt / 1000; wrap(); }
    requestAnimationFrame(tick);
  }
  function nudge(dir) { marq.scrollBy({ left: dir * (originals[0].offsetWidth + 16), behavior: rm ? 'auto' : 'smooth' }); setTimeout(wrap, 600); }
  marq.addEventListener('mouseenter', function () { hov = true; }); marq.addEventListener('mouseleave', function () { hov = false; });
  marq.addEventListener('focusin', function () { foc = true; }); marq.addEventListener('focusout', function () { foc = false; });
  marq.addEventListener('scroll', function () { if (!drag) wrap(); }, { passive: true });
  marq.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { nudge(-1); e.preventDefault(); } if (e.key === 'ArrowRight') { nudge(1); e.preventDefault(); } });
  var moved = false;
  marq.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && !e.target.closest('iframe')) { drag = { x: e.clientX, s: marq.scrollLeft }; moved = false; } });
  addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (Math.abs(dx) > 5) { moved = true; marq.classList.add('is-drag'); } if (moved) { marq.scrollLeft = drag.s - dx; wrap(); } });
  addEventListener('pointerup', function () { drag = null; marq.classList.remove('is-drag'); setTimeout(function () { moved = false; }, 0); });
  marq.addEventListener('click', function (e) {
    if (moved) { e.preventDefault(); e.stopPropagation(); return; }
    var b = e.target.closest('.vs-play'); if (!b) return;
    var f = d.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0&modestbranding=1&playsinline=1' + (b.dataset.start ? '&start=' + b.dataset.start : '');
    f.title = 'GreenMetrics on YouTube'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true;
    b.parentNode.replaceChild(f, b); playing = true;
  }, true);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: .15 }).observe(marq);
  var pp = root.querySelector('.vs-pp');
  if (held) { pp.textContent = '\u25B6'; pp.setAttribute('aria-pressed', 'true'); pp.setAttribute('aria-label', 'Play'); }
  pp.addEventListener('click', function () { held = !held; playing = false; pp.textContent = held ? '\u25B6' : '\u275A\u275A'; pp.setAttribute('aria-pressed', held ? 'true' : 'false'); pp.setAttribute('aria-label', held ? 'Play' : 'Pause'); });
  root.querySelector('.vs-prev').addEventListener('click', function () { nudge(-1); });
  root.querySelector('.vs-next').addEventListener('click', function () { nudge(1); });
  VIDEOS.forEach(loadTitle);
  var done = false; function start() { if (done) return; done = true; build(); requestAnimationFrame(tick); }
  if (d.readyState === 'complete') start(); else addEventListener('load', start);
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 200); });
})();
