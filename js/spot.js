/* Światło spotowe za kursorem: jedno dla całej strony, tylko na ciemnym tle.
   Nowa ciemna sekcja? Dopisz jej selektor do DARK. */
(function () {
  'use strict';

  var DARK = [
    '.nh',                  // hero
    '.cl-hero',             // hero cennika
    '.brands',              // marki, cenniki
    '.nw',                  // aktualności
    '.pc',                  // polecamy
    '.dl-intro__card',      // ciemna karta kontaktu
    '.cn',                  // cennik na stronie głównej
    '.cp--dark',            // współpraca, ciemna sekcja
    '.nl',                  // newsletter (tło, bez jasnej karty)
    '.ft'                   // stopka
  ].join(',');

  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)');

  var lights = [];
  function add(host, name) {
    var el = document.createElement('div'), dot = document.createElement('i');
    el.className = name;
    el.setAttribute('aria-hidden', 'true');
    el.appendChild(dot);
    host.appendChild(el);
    lights.push({ host: host, el: el, dot: dot, seen: true });
  }
  Array.prototype.forEach.call(document.querySelectorAll(DARK), function (host) {
    // Hero ma prawie czarne tło, więc dostaje drugą, mocniejszą warstwę za panelem ze zdjęciem
    if (host.matches('.nh, .cl-hero')) add(host, 'spot spot--hero');
    add(host, 'spot');
  });
  if (!lights.length) return;

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (n) {
        lights.forEach(function (l) { if (l.host === n.target) l.seen = n.isIntersecting; });
      });
      wake();
    });
    lights.forEach(function (l) { io.observe(l.host); });
  }

  var on = false, raf = 0, last = 0;
  var cur = { x: 0, y: 0 }, tgt = { x: 0, y: 0 };   // położenie w oknie, w pikselach

  function draw() {
    var spots = lights.filter(function (l) { return l.seen; });
    var boxes = spots.map(function (l) { return l.el.getBoundingClientRect(); });
    spots.forEach(function (l, i) {
      l.dot.style.transform = 'translate3d(' + (cur.x - boxes[i].left).toFixed(1) + 'px,' + (cur.y - boxes[i].top).toFixed(1) + 'px,0)';
    });
  }
  function tick(now) {
    var k = still.matches ? 1 : 1 - Math.pow(0.88, Math.min(now - last, 100) / 16.7);
    last = now;
    cur.x += (tgt.x - cur.x) * k;
    cur.y += (tgt.y - cur.y) * k;
    draw();
    raf = Math.abs(tgt.x - cur.x) > 0.3 || Math.abs(tgt.y - cur.y) > 0.3 ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function show(v) {
    on = v;
    lights.forEach(function (l) { l.el.classList.toggle('is-on', v); });
  }

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    tgt.x = e.clientX; tgt.y = e.clientY;
    if (!on) { cur.x = tgt.x; cur.y = tgt.y; show(true); }
    wake();
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { show(false); });
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', wake);
})();
