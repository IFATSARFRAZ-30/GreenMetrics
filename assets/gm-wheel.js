/* Tools & Guides: the Templates and Tools lists turn like a wheel, bottom to top, showing 3 to 4 items at a time. */
(function () {
  var d = document, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lists() { return [].slice.call(d.querySelectorAll('.tg-col .tg-list')); }
  lists().forEach(function (list) {
    var items = [].slice.call(list.children); if (items.length < 3) return;
    var view = d.createElement('div'); view.className = 'tgw'; view.tabIndex = 0;
    view.setAttribute('role', 'region'); view.setAttribute('aria-label', list.parentNode.getAttribute('aria-label') + '. Turns automatically; use the buttons or arrow keys.');
    list.parentNode.insertBefore(view, list); view.appendChild(list);
    var ctl = d.createElement('div'); ctl.className = 'tgw-ctl';
    ctl.innerHTML = '<button type="button" class="tgw-up" aria-label="Previous">&uarr;</button><button type="button" class="tgw-pp" aria-label="Pause" aria-pressed="false">&#10074;&#10074;</button><button type="button" class="tgw-dn" aria-label="Next">&darr;</button>';
    view.parentNode.insertBefore(ctl, view.nextSibling);
    var pend = 0, held = rm, hov = false, foc = false, vis = true, last = null, setH = 0, gap = 14;
    function build() {
      [].slice.call(list.querySelectorAll('.tgw-clone')).forEach(function (c) { c.remove(); });
      gap = parseFloat(getComputedStyle(list).rowGap || 14) || 14;
      var h = items.map(function (i) { return i.offsetHeight; });
      var show = innerWidth < 700 ? 2 : 3;
      var vh = 0; for (var k = 0; k < show; k++) vh += h[k % h.length] + gap; vh += (h[show % h.length]) * 0.55;
      view.style.height = Math.round(vh) + 'px';
      setH = h.reduce(function (a, b) { return a + b + gap; }, 0);
      for (var c = 0; c < 2; c++) items.forEach(function (o) {
        var cl = o.cloneNode(true); cl.classList.add('tgw-clone'); cl.setAttribute('aria-hidden', 'true'); cl.tabIndex = -1;
        [].slice.call(cl.querySelectorAll('a')).forEach(function (x) { x.tabIndex = -1; }); list.appendChild(cl);
      });
      view.scrollTop = setH;
    }
    function wrap() { if (view.scrollTop >= setH * 2) view.scrollTop -= setH; else if (view.scrollTop <= 0) view.scrollTop += setH; }
    function tick(t) {
      if (last === null) last = t; var dt = Math.min(64, t - last); last = t;
      if (pend) { var st = Math.abs(pend) < 1.5 ? pend : pend * (rm ? 1 : .14); view.scrollTop += st; pend -= st; wrap(); }
      else if (!held && !hov && !foc && vis && !d.hidden) { view.scrollTop += 30 * dt / 1000; wrap(); }
      requestAnimationFrame(tick);
    }
    function nudge(dir) { pend += dir * (items[0].offsetHeight + gap); }
    view.addEventListener('mouseenter', function () { hov = true; }); view.addEventListener('mouseleave', function () { hov = false; });
    view.addEventListener('focusin', function () { foc = true; }); view.addEventListener('focusout', function () { foc = false; });
    view.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp') { nudge(-1); e.preventDefault(); } if (e.key === 'ArrowDown') { nudge(1); e.preventDefault(); } });
    ctl.querySelector('.tgw-up').addEventListener('click', function () { nudge(-1); });
    ctl.querySelector('.tgw-dn').addEventListener('click', function () { nudge(1); });
    var pp = ctl.querySelector('.tgw-pp');
    if (held) { pp.textContent = '\u25B6'; pp.setAttribute('aria-pressed', 'true'); pp.setAttribute('aria-label', 'Play'); }
    pp.addEventListener('click', function () { held = !held; pp.textContent = held ? '\u25B6' : '\u275A\u275A'; pp.setAttribute('aria-pressed', held ? 'true' : 'false'); pp.setAttribute('aria-label', held ? 'Play' : 'Pause'); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: .1 }).observe(view);
    /* touch: drag the wheel with a finger */
    var y0 = null, s0 = 0; view.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; s0 = view.scrollTop; hov = true; }, { passive: true });
    view.addEventListener('touchmove', function (e) { if (y0 !== null) { view.scrollTop = s0 - (e.touches[0].clientY - y0); wrap(); } }, { passive: true });
    view.addEventListener('touchend', function () { y0 = null; hov = false; });
    function start() { build(); requestAnimationFrame(tick); }
    if (d.readyState === 'complete') start(); else addEventListener('load', start);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 200); });
  });
})();
