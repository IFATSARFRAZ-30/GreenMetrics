/* GreenMetrics home page carousels: square carousel, revolving door, channel marquee. */
(function () {
  var d = document, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
  function mod(n, m) { return ((n % m) + m) % m; }

  /* shared helper: autoplay that pauses on hover, focus, hidden tab, off-screen and the pause button */
  function player(root, step, ms, ppBtn) {
    var timer = null, held = false, hov = false, foc = false, vis = true, hid = false;
    function run() { clearInterval(timer); if (!rm && !held && !hov && !foc && vis && !hid) timer = setInterval(step, ms); else timer = null; }
    root.addEventListener('mouseenter', function () { hov = true; run(); });
    root.addEventListener('mouseleave', function () { hov = false; run(); });
    root.addEventListener('focusin', function () { foc = true; run(); });
    root.addEventListener('focusout', function () { foc = false; run(); });
    d.addEventListener('visibilitychange', function () { hid = d.hidden; run(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; run(); }, { threshold: .25 }).observe(root);
    if (ppBtn) {
      if (rm) { held = true; ppBtn.textContent = '\u25B6'; ppBtn.setAttribute('aria-pressed', 'true'); ppBtn.setAttribute('aria-label', 'Play'); }
      ppBtn.addEventListener('click', function () {
        held = !held; ppBtn.textContent = held ? '\u25B6' : '\u275A\u275A';
        ppBtn.setAttribute('aria-pressed', held ? 'true' : 'false'); ppBtn.setAttribute('aria-label', held ? 'Play' : 'Pause'); run();
      });
    }
    run();
    return { restart: run };
  }
  function swipe(el, onLeft, onRight) {
    var x0 = null, moved = false;
    el.addEventListener('pointerdown', function (e) { if (e.target.closest('.gx-ctl,.gx-dots')) return; x0 = e.clientX; moved = false; });
    el.addEventListener('pointermove', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 12) moved = true; });
    el.addEventListener('pointerup', function (e) {
      if (x0 === null) return; var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) (dx < 0 ? onLeft : onRight)();
    });
    el.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  }

  /* ---------------- square carousel ---------------- */
  function square(root) {
    var track = $('.gx-sq-track', root), slides = $$('.gx-sq-slide', root), n = slides.length, i = 0, dots = [];
    var dotBox = $('.gx-dots', root);
    slides.forEach(function (s, k) {
      var b = d.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Go to ' + ($('b', s) ? $('b', s).textContent : 'item ' + (k + 1)));
      b.addEventListener('click', function () { go(k); pl.restart(); }); dotBox.appendChild(b); dots.push(b);
    });
    function go(k) {
      i = mod(k, n); track.style.transform = 'translateX(' + (-i * 100) + '%)';
      slides.forEach(function (s, j) { s.setAttribute('aria-hidden', j === i ? 'false' : 'true'); s.tabIndex = j === i ? 0 : -1; });
      dots.forEach(function (b, j) { b.classList.toggle('on', j === i); });
    }
    var pl = player(root, function () { go(i + 1); }, 5500, $('.gx-pp', root));
    $('.gx-prev', root).addEventListener('click', function () { go(i - 1); pl.restart(); });
    $('.gx-next', root).addEventListener('click', function () { go(i + 1); pl.restart(); });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { go(i - 1); e.preventDefault(); } if (e.key === 'ArrowRight') { go(i + 1); e.preventDefault(); }
    });
    swipe(root, function () { go(i + 1); }, function () { go(i - 1); });
    go(0);
  }

  /* ---------------- revolving door ---------------- */
  function door(root) {
    var stage = $('.gx-stage', root), ring = $('.gx-ring', root), faces = $$('.gx-face', ring), n = faces.length, idx = 0, dots = [];
    var dotBox = $('.gx-dots', root);
    faces.forEach(function (f, k) {
      f.style.setProperty('--i', k);
      var b = d.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show ' + ($('b', f) ? $('b', f).textContent : 'tool ' + (k + 1)));
      b.addEventListener('click', function () { var cur = mod(idx, n); go(idx + (k - cur)); pl.restart(); }); dotBox.appendChild(b); dots.push(b);
    });
    function size() {
      var w = stage.clientWidth, h = stage.clientHeight;
      var W = Math.max(230, Math.min(320, w * .62)), H = Math.max(280, Math.min(360, h - 36));
      var R = (W / 2) / Math.tan(Math.PI / n) + 6;
      ring.style.setProperty('--w', W + 'px'); ring.style.setProperty('--h', H + 'px'); ring.style.setProperty('--r', R + 'px'); ring.style.setProperty('--step', (360 / n) + 'deg');
    }
    function go(k) {
      idx = k; var cur = mod(idx, n);
      ring.style.setProperty('--rot', (-idx * 360 / n) + 'deg');
      faces.forEach(function (f, j) { var on = j === cur; f.classList.toggle('front', on); f.tabIndex = on ? 0 : -1; f.setAttribute('aria-hidden', on ? 'false' : 'true'); });
      dots.forEach(function (b, j) { b.classList.toggle('on', j === cur); });
    }
    size(); if ('ResizeObserver' in window) new ResizeObserver(size).observe(stage); else addEventListener('resize', size);
    var pl = player(root, function () { go(idx + 1); }, 4200, $('.gx-pp', root));
    $('.gx-prev', root).addEventListener('click', function () { go(idx - 1); pl.restart(); });
    $('.gx-next', root).addEventListener('click', function () { go(idx + 1); pl.restart(); });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { go(idx - 1); e.preventDefault(); } if (e.key === 'ArrowRight') { go(idx + 1); e.preventDefault(); }
    });
    swipe(root, function () { go(idx + 1); }, function () { go(idx - 1); });
    /* click a side card to bring it to the front */
    faces.forEach(function (f, k) {
      f.addEventListener('click', function (e) {
        if (f.classList.contains('front')) return;
        e.preventDefault(); var cur = mod(idx, n), diff = mod(k - cur + n / 2, n) - n / 2; go(idx + diff); pl.restart();
      });
    });
    /* mouse parallax: the door tilts its viewpoint toward the pointer */
    if (!rm) {
      root.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return; var r = root.getBoundingClientRect();
        root.style.setProperty('--ox', (((e.clientX - r.left) / r.width - .5) * 90).toFixed(1) + 'px');
        root.style.setProperty('--oy', (((e.clientY - r.top) / r.height - .5) * 40).toFixed(1) + 'px');
      });
      root.addEventListener('pointerleave', function () { root.style.setProperty('--ox', '0px'); root.style.setProperty('--oy', '0px'); });
    }
    /* slide counter + autoplay progress state */
    var cnt = d.createElement('span'); cnt.className = 'gx-count'; cnt.setAttribute('aria-hidden', 'true');
    var barEl = $('.gx-door-bar', root); barEl.insertBefore(cnt, $('.gx-ctl', barEl));
    function pad(v) { return (v < 10 ? '0' : '') + v; }
    var baseGo = go; go = function (k) { baseGo(k); cnt.textContent = pad(mod(k, n) + 1) + ' / ' + pad(n); };
    root.addEventListener('mouseenter', function () { root.classList.add('is-hov'); });
    root.addEventListener('mouseleave', function () { root.classList.remove('is-hov'); });
    $('.gx-pp', root).addEventListener('click', function () { root.classList.toggle('is-held'); });
    go(0);
  }

  /* ---------------- channel marquee (moves right to left, loops, can be scrolled by hand) ---------------- */
  function marquee(root) {
    var track = $('.gx-marq-track', root), originals = $$('.gx-vcard', track), setW = 0, last = null;
    var paused = false, hov = false, foc = false, vis = true, playing = false, held = rm, drag = null;
    var pp = $('.gx-pp', root.parentNode);
    function build() {
      $$('.gx-clone', track).forEach(function (c) { c.remove(); });
      setW = track.scrollWidth + parseFloat(getComputedStyle(track).columnGap || 22);
      var copies = Math.max(2, Math.ceil(root.clientWidth / setW) + 2);
      for (var c = 0; c < copies; c++) originals.forEach(function (o) {
        var cl = o.cloneNode(true); cl.classList.add('gx-clone'); cl.setAttribute('aria-hidden', 'true');
        $$('a,button', cl).forEach(function (x) { x.tabIndex = -1; }); track.appendChild(cl);
      });
      root.scrollLeft = setW;
    }
    function wrap() { if (root.scrollLeft >= setW * 2) root.scrollLeft -= setW; else if (root.scrollLeft <= 0) root.scrollLeft += setW; }
    function tick(t) {
      if (last === null) last = t; var dt = Math.min(64, t - last); last = t;
      if (!held && !hov && !foc && vis && !playing && !drag && !d.hidden) { root.scrollLeft += 42 * dt / 1000; wrap(); }
      requestAnimationFrame(tick);
    }
    function nudge(dir) { root.scrollBy({ left: dir * (originals[0].offsetWidth + 22), behavior: rm ? 'auto' : 'smooth' }); setTimeout(wrap, 600); }
    root.addEventListener('mouseenter', function () { hov = true; }); root.addEventListener('mouseleave', function () { hov = false; });
    root.addEventListener('focusin', function () { foc = true; }); root.addEventListener('focusout', function () { foc = false; });
    root.addEventListener('scroll', function () { if (!drag) wrap(); }, { passive: true });
    root.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && !e.target.closest('button,a,iframe')) drag = { x: e.clientX, s: root.scrollLeft }; });
    addEventListener('pointermove', function (e) { if (drag) { root.scrollLeft = drag.s - (e.clientX - drag.x); wrap(); } });
    addEventListener('pointerup', function () { drag = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: .15 }).observe(root);
    if (pp) {
      if (held) { pp.textContent = '\u25B6'; pp.setAttribute('aria-pressed', 'true'); pp.setAttribute('aria-label', 'Play'); }
      pp.addEventListener('click', function () { held = !held; playing = false; pp.textContent = held ? '\u25B6' : '\u275A\u275A'; pp.setAttribute('aria-pressed', held ? 'true' : 'false'); pp.setAttribute('aria-label', held ? 'Play' : 'Pause'); });
    }
    var ctl = root.parentNode;
    $('.gx-prev', ctl).addEventListener('click', function () { nudge(-1); }); $('.gx-next', ctl).addEventListener('click', function () { nudge(1); });
    /* click a thumbnail to play it in place; the marquee stops while a video is playing */
    root.addEventListener('click', function (e) {
      var b = e.target.closest('.gx-vplay'); if (!b) return;
      var f = d.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0&modestbranding=1&playsinline=1' + (b.dataset.start ? '&start=' + b.dataset.start : '');
      f.title = 'GreenMetrics on YouTube'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true;
      b.parentNode.replaceChild(f, b); playing = true;
    });
    var done = false; function start() { if (done) return; done = true; build(); requestAnimationFrame(tick); }
    if (d.readyState === 'complete') start(); else addEventListener('load', start);
    setTimeout(start, 1500);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { var frac = root.scrollLeft / (setW || 1); build(); }, 250); });
  }

  function init() {
    var s = $('#gxSq'); if (s) square(s);
    var dr = $('#gxDoor'); if (dr) door(dr);
    var m = $('#gxMarq'); if (m) marquee(m);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
