/* SEKCJA Cennik — tła zmieniane płynnie (krycie), suwak pokazuje i zmienia slajd.
   Suwak: przeciąganie (mysz, dotyk), kliknięcie w tor, strzałki / Home / End.
   Samoczynna zmiana co 6,5 s, wstrzymana przy kursorze nad sekcją, fokusie,
   przeciąganiu, poza ekranem i przy ograniczeniu ruchu. Bez zależności. */
(function () {
  'use strict';

  var section = document.getElementById('cennik');
  if (!section) return;
  var slides = Array.prototype.slice.call(section.querySelectorAll('.cn-slide'));
  var slider = section.querySelector('.cn-slider');
  var thumb = section.querySelector('.cn-slider__thumb');
  if (slides.length < 2 || !slider) return;

  var AUTO_MS = 6500;
  var FIRST = 9, LAST = 90;          // pozycje skrajne uchwytu w % toru (jak w projekcie)
  var count = slides.length;
  var current = 0;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  var clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };
  var posOf = function (i) { return FIRST + i * (LAST - FIRST) / (count - 1); };

  function setThumb(pct) { slider.style.setProperty('--pos', pct.toFixed(2) + '%'); }

  function show(i) {
    i = ((i % count) + count) % count;
    if (i !== current) {
      slides[current].classList.remove('is-active');
      slides[current].setAttribute('aria-hidden', 'true');
      current = i;
      slides[current].classList.add('is-active');
      slides[current].setAttribute('aria-hidden', 'false');
    }
    slider.setAttribute('aria-valuenow', String(current + 1));
    slider.setAttribute('aria-valuetext', 'Zdjęcie ' + (current + 1) + ' z ' + count);
  }
  function goTo(i) { show(i); setThumb(posOf(current)); }

  /* ---------- Przeciąganie i kliknięcie w tor ---------- */
  var drag = null;
  function pctAt(e) {
    var r = slider.getBoundingClientRect();
    return clamp((e.clientX - r.left) / r.width * 100, FIRST, LAST);
  }
  function nearest(pct) { return Math.round((pct - FIRST) / (LAST - FIRST) * (count - 1)); }

  slider.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    slider.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, moved: false };
    held = true; clearTimeout(timer);
    // Kliknięcie poza uchwytem: uchwyt jedzie płynnie do najbliższej pozycji
    if (e.target !== thumb) goTo(nearest(pctAt(e)));
  });
  slider.addEventListener('pointermove', function (e) {
    if (!drag) return;
    if (!drag.moved && Math.abs(e.clientX - drag.x) < 3) return;
    drag.moved = true;
    slider.classList.add('is-dragging');
    var p = pctAt(e);
    setThumb(p);                     // uchwyt podąża za palcem / kursorem
    show(nearest(p));                // tło zmienia się po przekroczeniu połowy drogi
  });
  function endDrag() {
    if (!drag) return;
    slider.classList.remove('is-dragging');
    setThumb(posOf(current));        // dociągnięcie do pozycji slajdu
    drag = null;
    held = false; schedule();
  }
  slider.addEventListener('pointerup', endDrag);
  slider.addEventListener('pointercancel', endDrag);

  /* ---------- Klawiatura ---------- */
  slider.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowUp') { e.preventDefault(); goTo(Math.min(count - 1, current + 1)); }
    else if (k === 'ArrowLeft' || k === 'ArrowDown') { e.preventDefault(); goTo(Math.max(0, current - 1)); }
    else if (k === 'Home') { e.preventDefault(); goTo(0); }
    else if (k === 'End') { e.preventDefault(); goTo(count - 1); }
  });

  /* ---------- Samoczynna zmiana ---------- */
  var timer = 0, hovered = false, focused = false, visible = false, held = false;
  function canAuto() { return visible && !hovered && !focused && !held && !document.hidden && !reduced.matches; }
  function schedule() {
    clearTimeout(timer);
    if (canAuto()) timer = setTimeout(function () { goTo(current + 1); schedule(); }, AUTO_MS);
  }
  section.addEventListener('mouseenter', function () { hovered = true; schedule(); });
  section.addEventListener('mouseleave', function () { hovered = false; schedule(); });
  section.addEventListener('focusin', function () { focused = true; schedule(); });
  section.addEventListener('focusout', function () { focused = section.contains(document.activeElement); schedule(); });
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; schedule(); }, { threshold: 0.4 }).observe(section);
  }

  /* ---------- Start ---------- */
  slider.setAttribute('aria-valuemin', '1');
  slider.setAttribute('aria-valuemax', String(count));
  slides.forEach(function (s, i) {
    s.classList.toggle('is-active', i === 0);
    s.setAttribute('aria-hidden', String(i !== 0));
  });
  goTo(0);
})();
