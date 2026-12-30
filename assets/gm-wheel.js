/* Tools & Guides: the Templates and Tools lists are scrollable panels (3-4 items visible) driven by the visitor: touch, wheel, scrollbar, arrow keys or the up/down buttons. No automatic movement. */
(function () {
  var d = document, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].slice.call(d.querySelectorAll('.tg-col .tg-list')).forEach(function (list) {
    var items = [].slice.call(list.children); if (items.length < 3) return;
    var view = d.createElement('div'); view.className = 'tgw'; view.tabIndex = 0;
    view.setAttribute('role', 'region'); view.setAttribute('aria-label', list.parentNode.getAttribute('aria-label') + '. Scroll, or use the buttons or arrow keys.');
    list.parentNode.insertBefore(view, list); view.appendChild(list);
    var ctl = d.createElement('div'); ctl.className = 'tgw-ctl';
    ctl.innerHTML = '<button type="button" class="tgw-up" aria-label="Previous">&uarr;</button><button type="button" class="tgw-dn" aria-label="Next">&darr;</button>';
    view.parentNode.insertBefore(ctl, view.nextSibling);
    function size() {
      var gap = parseFloat(getComputedStyle(list).rowGap || 14) || 14;
      var show = innerWidth < 700 ? 2 : 3, vh = 0;
      for (var k = 0; k < show; k++) vh += items[k].offsetHeight + gap;
      vh += items[show].offsetHeight * 0.55;
      view.style.height = Math.round(vh) + 'px'; return gap;
    }
    function step(dir) { var gap = size(); view.scrollBy({ top: dir * (items[0].offsetHeight + gap), behavior: rm ? 'auto' : 'smooth' }); }
    view.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp') { step(-1); e.preventDefault(); } if (e.key === 'ArrowDown') { step(1); e.preventDefault(); } });
    ctl.querySelector('.tgw-up').addEventListener('click', function () { step(-1); });
    ctl.querySelector('.tgw-dn').addEventListener('click', function () { step(1); });
    function start() { size(); } if (d.readyState === 'complete') start(); else addEventListener('load', start);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
  });
})();
