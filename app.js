/* Lamma landing page: house motion tier. */
/* HOUSE STANDARD v1 - strong motion tier. Runs before house.js; house.js stands down. */
(function () {
  var d = document, root = d.documentElement;
  root.classList.add('strong');
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (mq && mq.matches) { root.classList.add('no-motion'); return; }
  root.classList.add('js-motion');

  var AR = (root.lang || '').slice(0, 2) === 'ar';
  var NUM = AR ? '٠١٢٣٤٥٦٧٨٩' : '0123456789';
  var fmt = function (n) { return String(Math.round(n)).replace(/\d/g, function (x) { return NUM[+x]; }); };

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    for (var i = 0; i < es.length; i++) {
      var t = es[i].target;
      if (!es[i].isIntersecting) continue;
      t.classList.add('in');
      if (t.hasAttribute('data-to')) countUp(t);
      io.unobserve(t);
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 }) : null; /* threshold 0: a section taller than the viewport must still fire */

  /* 1. hero parallax: the photograph lags the content */
  var heroImg = d.querySelector('.hero-media img'), heroBox = d.querySelector('.hero-media');
  var lastY = -1;
  function parallax() {
    if (!heroImg || !heroBox) return;
    var r = heroBox.getBoundingClientRect();
    if (r.bottom < -120 || r.top > (window.innerHeight || 0) + 120) return;
    var h = heroBox.getBoundingClientRect().height;
    var maxShift = Math.max(12, h * 0.12 - 4);
    var y = Math.min(maxShift, Math.max(0, (window.pageYOffset || 0) * 0.18));
    if (Math.abs(y - lastY) < 0.4) return;
    lastY = y;
    heroImg.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) scale(1.24)';
  }

  /* 2. masked line reveal on headlines */
  function mask(el, base) {
    if (!el || el.hasAttribute('data-masked')) return;
    el.setAttribute('data-masked', '');
    var parts = el.innerHTML.split(/<br\s*\/?>/i);
    var html = '';
    for (var i = 0; i < parts.length; i++) {
      html += '<span class="mline"><span class="mline-in" style="transition-delay:' + (base + i * 110) + 'ms">' + parts[i] + '</span></span>';
    }
    el.innerHTML = html;
    var lines = el.querySelectorAll('.mline');
    for (var j = 0; j < lines.length; j++) { if (io) io.observe(lines[j]); else lines[j].classList.add('in'); }
  }

  /* 5. count-up, taken over from the page's own counter */
  function countUp(el) {
    var to = +el.getAttribute('data-to'), t0 = null, dur = 1400;
    if (!isFinite(to)) return;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = d.querySelectorAll('[data-count]');
  for (var ci = 0; ci < counters.length; ci++) {
    counters[ci].setAttribute('data-to', counters[ci].getAttribute('data-count'));
    counters[ci].removeAttribute('data-count');
    counters[ci].textContent = fmt(0);
    if (io) io.observe(counters[ci]);
  }

  /* 3 + 4. curtains and staggered entrances.
     Auto mode: no per-site selectors. Every section's blocks enter on their own, and any
     grid or flex row of cards staggers. A site may override with window.HOUSE_MOTION.groups. */
  var cfg = window.HOUSE_MOTION || {};
  var groups = cfg.groups || null;
  function rise(el, i) {
    if (!el || el.hasAttribute('data-rise-strong')) return;
    el.setAttribute('data-rise-strong', '');
    el.style.setProperty('--i', Math.min(i, 6));
    if (io) { io.observe(el); } else { el.classList.add('in'); }
  }
  function visible(el) { return el.offsetHeight > 24 && el.offsetWidth > 40; }
  function autoGroups() {
    var secs = d.querySelectorAll('section, main, footer');
    for (var s = 0; s < secs.length; s++) {
      var kids = secs[s].children, n = 0;
      for (var k = 0; k < kids.length; k++) {
        var el = kids[k];
        if (!visible(el) || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue;
        var disp = getComputedStyle(el).display, inner = [];
        if ((disp === 'grid' || disp === 'flex') && el.children.length > 1) {
          for (var c = 0; c < el.children.length; c++) if (visible(el.children[c])) inner.push(el.children[c]);
        }
        if (inner.length > 1) { for (var j = 0; j < inner.length; j++) rise(inner[j], j); }
        else { rise(el, n++); }
      }
    }
  }
  function stagger() {
    if (!groups) { autoGroups(); return; }
    for (var g = 0; g < groups.length; g++) {
      var list = d.querySelectorAll(groups[g]);
      for (var i = 0; i < list.length; i++) rise(list[i], i);
    }
  }
  function curtains() {
    var list = cfg.curtains ? d.querySelectorAll(cfg.curtains) : d.querySelectorAll('img');
    for (var i = 0; i < list.length; i++) {
      var img = list[i], frame = img.parentElement;
      if (cfg.curtains && img.tagName !== 'IMG') { frame = img; img = img.querySelector('img'); }
      if (!img || !frame || frame.classList.contains('curtain')) continue;
      if (!cfg.curtains && (img.clientWidth < 220 || img.clientHeight < 120)) continue;
      frame.classList.add('curtain');
      if (io) { io.observe(frame); } else { frame.classList.add('in'); }
    }
  }
  function build() {
    var h1 = d.querySelector('.hero h1'); if (h1) mask(h1, 260);
    var h2s = d.querySelectorAll('h2');
    for (var i = 0; i < h2s.length; i++) mask(h2s[i], 0);
    stagger(); curtains();
  }
  build();
  /* only now is anything allowed to be hidden: a failure above leaves a complete page */
  root.classList.add('motion-armed');
  window.addEventListener('error', function () { root.classList.remove('motion-armed'); });
  var grid = d.getElementById('menuGrid');
  if (grid && window.MutationObserver) {
    new MutationObserver(function () { stagger(); curtains(); }).observe(grid, { childList: true });
  }
  d.addEventListener('DOMContentLoaded', build);
  window.addEventListener('load', function () { build(); curtains(); sweep(); });
  /* the sweep also runs on a slow timer, so a restored scroll position, an anchor
     jump, a synthetic scroll or a very fast flick can never strand a block hidden */
  var sweepTicks = 0;
  var sweepTimer = setInterval(function () {
    sweep();
    sweepTicks++;
    if (sweepTicks > 75 || !d.querySelector('[data-rise-strong]:not(.in),.mline:not(.in),.curtain:not(.in)')) clearInterval(sweepTimer);
  }, 400);

  /* 6. header: shrinks and gains its shadow after 40px */

  /* 8. safety sweep: a fast flick can move a block past the observer between two
     frames and leave it hidden for good. Anything at or above the fold is revealed
     on every scroll frame, so no block can stay invisible once it has been passed. */
  function sweep() {
    var els = d.querySelectorAll('[data-rise-strong]:not(.in),.mline:not(.in),.curtain:not(.in)');
    var vh = window.innerHeight || 0;
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.top < vh - 24 || r.bottom < 0) els[i].classList.add('in');
    }
  }

  var bar = d.querySelector('header.bar'), tick = false;
  function onScroll() {
    if (tick) return; tick = true;
    requestAnimationFrame(function () {
      tick = false;
      if (bar) bar.classList.toggle('stuck', (window.pageYOffset || 0) > 40);
      parallax();
      sweep();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 7. page fade in, and fade out when leaving for another page */
  var fade = d.createElement('div');
  fade.id = 'pagefade';
  fade.style.opacity = '1';
  d.body.appendChild(fade);
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { fade.style.opacity = '0'; });
  });
  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!/\.(html|md)(\?|#|$)/i.test(href)) return;
    if (a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    fade.classList.add('on');
    setTimeout(function () { window.location.href = href; }, 280);
  });
})();

