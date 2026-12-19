/* Articles page: videos-only carousel. Edit the VIDEOS list to change titles or add videos. */
(function () {
  var VIDEOS = [
    { id: 'cpP-AxrhGnA', title: 'Latest from the GreenMetrics channel', note: 'The newest video on sustainability reporting and assurance.' },
    { id: 'SVetNKQB8DA', title: 'From the GreenMetrics channel', note: 'Plain-language explainers on ESG reporting, GRI and IFRS S1/S2.', start: 2 },
    { id: 'urWagJhYK3c', title: 'From the GreenMetrics channel', note: 'Practical walk-throughs for teams preparing their first report.' },
    { id: '6SmeDbgeSOs', title: 'From the GreenMetrics channel', note: 'Assurance, evidence and what auditors actually look for.', start: 2 }
  ];
  var CHANNEL = 'https://www.youtube.com/@GreenMetrics100';
  var d = document, root = d.getElementById('videos'); if (!root) return;
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pad(v) { return (v < 10 ? '0' : '') + v; }
  function mod(n, m) { return ((n % m) + m) % m; }
  function el(t, c, h) { var e = d.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; }
  var n = VIDEOS.length, i = 0, held = false, hov = false, stopped = rm, timer = null, DUR = 6000;
  root.className = 'vc'; root.innerHTML = '';
  var main = el('div', 'vc-main'), stage = el('div', 'vc-stage');
  stage.appendChild(el('span', 'vc-tag', 'Video'));
  var thumbs = VIDEOS.map(function (v) { var im = el('img', 'vc-thumb'); im.src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg'; im.alt = ''; im.loading = 'lazy'; im.onerror = function () { im.style.display = 'none'; }; stage.appendChild(im); return im; });
  var play = el('button', 'vc-play', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>'); play.type = 'button'; play.setAttribute('aria-label', 'Play video');
  stage.appendChild(play);
  var cap = el('div', 'vc-cap'), kind = el('span', 'vc-kind'), h = el('h2'), note = el('p');
  cap.appendChild(kind); cap.appendChild(h); cap.appendChild(note);
  main.appendChild(stage); main.appendChild(cap);
  var side = el('div', 'vc-side', '<h3>Up next</h3>'), list = el('ol', 'vc-list');
  var items = VIDEOS.map(function (v, k) {
    var li = el('li'), b = el('button', 'vc-item', '<img alt="" loading="lazy" src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg"><span><b>' + (k === 0 ? 'Latest video' : 'Video ' + pad(k + 1)) + '</b><small>Watch now</small></span><i class="bar"></i>');
    var th = b.querySelector('img'); th.onerror = function () { th.style.visibility = 'hidden'; };
    b.type = 'button'; b.setAttribute('aria-label', 'Show video ' + (k + 1)); b.addEventListener('click', function () { show(k); restart(); }); li.appendChild(b); list.appendChild(li); return b;
  });
  side.appendChild(list);
  var bar = el('div', 'vc-bar');
  var sub = el('a', 'vc-sub', 'Subscribe on YouTube &rarr;'); sub.href = CHANNEL; sub.target = '_blank'; sub.rel = 'noopener';
  var count = el('span', 'vc-count'); count.setAttribute('aria-hidden', 'true');
  var ctl = el('div', 'vc-ctl', '<button type="button" class="vc-prev" aria-label="Previous video">&lsaquo;</button><button type="button" class="vc-pp" aria-label="Pause" aria-pressed="false">&#10074;&#10074;</button><button type="button" class="vc-next" aria-label="Next video">&rsaquo;</button>');
  bar.appendChild(sub); bar.appendChild(count); bar.appendChild(ctl);
  root.appendChild(main); root.appendChild(side); root.appendChild(bar);
  root.setAttribute('role', 'region'); root.setAttribute('aria-roledescription', 'carousel'); root.tabIndex = 0;
  root.style.setProperty('--dur', DUR + 'ms');

  function resetStage() { var f = stage.querySelector('iframe'); if (f) f.remove(); play.style.display = ''; }
  function show(k) {
    i = mod(k, n); resetStage();
    thumbs.forEach(function (t, j) { t.classList.toggle('on', j === i); });
    items.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-current', j === i ? 'true' : 'false'); });
    cap.classList.add('swap');
    setTimeout(function () {
      kind.textContent = (i === 0 ? 'Latest video' : 'Video') + ' \u00B7 ' + pad(i + 1) + ' / ' + pad(n); h.textContent = VIDEOS[i].title; note.textContent = VIDEOS[i].note; cap.classList.remove('swap');
    }, rm ? 0 : 180);
    count.textContent = pad(i + 1) + ' / ' + pad(n);
    var cur = items[i]; if (cur.scrollIntoView && matchMedia('(max-width:900px)').matches) cur.parentNode.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
  function run() { clearInterval(timer); timer = null; if (!held && !hov && !stopped && !d.hidden) timer = setInterval(function () { show(i + 1); }, DUR); }
  function restart() { items.forEach(function (b) { var bb = b.querySelector('.bar'); bb.style.animation = 'none'; void bb.offsetWidth; bb.style.animation = ''; }); run(); }
  play.addEventListener('click', function () {
    var v = VIDEOS[i], f = d.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1' + (v.start ? '&start=' + v.start : '');
    f.title = 'GreenMetrics on YouTube'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true;
    stage.appendChild(f); play.style.display = 'none'; stopped = true; root.classList.add('is-stop'); run();
  });
  ctl.querySelector('.vc-prev').addEventListener('click', function () { show(i - 1); restart(); });
  ctl.querySelector('.vc-next').addEventListener('click', function () { show(i + 1); restart(); });
  var pp = ctl.querySelector('.vc-pp');
  if (rm) { pp.textContent = '\u25B6'; pp.setAttribute('aria-pressed', 'true'); pp.setAttribute('aria-label', 'Play'); held = true; }
  pp.addEventListener('click', function () {
    held = !held; stopped = false; root.classList.remove('is-stop'); root.classList.toggle('is-held', held);
    pp.textContent = held ? '\u25B6' : '\u275A\u275A'; pp.setAttribute('aria-pressed', held ? 'true' : 'false'); pp.setAttribute('aria-label', held ? 'Play' : 'Pause'); run();
  });
  root.addEventListener('mouseenter', function () { hov = true; root.classList.add('is-hov'); run(); });
  root.addEventListener('mouseleave', function () { hov = false; root.classList.remove('is-hov'); run(); });
  root.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { show(i - 1); restart(); e.preventDefault(); } if (e.key === 'ArrowRight') { show(i + 1); restart(); e.preventDefault(); } });
  var x0 = null; stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
  stage.addEventListener('pointerup', function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) { show(i + (dx < 0 ? 1 : -1)); restart(); } });
  d.addEventListener('visibilitychange', run);
  show(0); run();
})();
