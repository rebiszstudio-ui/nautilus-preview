/* SEKCJA Polecamy — slajdy przełączane pokrętłem.
   Pokrętło: przeciąganie (mysz, dotyk), kliknięcie = następny slajd,
   klawiatura: strzałki, Home, End. Pokrętło jest skokowe jak przełącznik w sprzęcie
   audio: slajd 1 = pierwsza (lewa) długa kreska podziałki, kolejne co 67,5° w prawo.
   Po ostatnim slajdzie wskaźnik wraca na początek.
   Przejście: nowy slajd wjeżdża i zakrywa poprzedni, który przesuwa się
   wolniej i przygasa (jak na podglądzie). Bez zależności. */
(function () {
  'use strict';

  var section = document.getElementById('polecamy');
  if (!section) return;

  var slides = Array.prototype.slice.call(section.querySelectorAll('.pc-slide'));
  var knob = section.querySelector('.pc-knob');
  if (slides.length < 2 || !knob) return;

  /* ---------- Ustawienia ---------- */
  var MAJOR = 67.5;           // odstęp długich kresek podziałki (jak w PDF)
  var DURATION = 1150;        // czas przejścia, ms
  var EASE = 'cubic-bezier(.77,0,.18,1)';
  var AUTO_MS = 7000;         // samoczynna zmiana co 7 s (wstrzymana przy kursorze/fokusie)
  var CLICK_SLOP = 5;         // px ruchu, do których naciśnięcie jest kliknięciem

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var pointer = knob.querySelector('.pc-knob__pointer');
  var scale = knob.querySelector('.pc-knob__scale');

  var count = slides.length;
  // Pozycje slajdów zaczynają się od pierwszej kreski (−135°). Krok 67,5° mieści
  // do 5 slajdów w zakresie podziałki; przy większej liczbie zakres dzieli się równo.
  var START = -135;
  var STEP = count <= 5 ? MAJOR : 270 / (count - 1);
  var posOf = function (i) { return START + i * STEP; };
  var current = 0;
  var angle = 0;              // aktualny kąt wskaźnika (bez zawijania)
  var running = [];           // trwające animacje przejścia

  /* ---------- Podziałka: pełny pierścień kresek co 7,5° (jak pokrętło sceny w hero),
     dłuższe kreski na pozycjach slajdów co 67,5° ---------- */
  var ticks = [];
  (function buildScale() {
    var NS = 'http://www.w3.org/2000/svg';
    for (var deg = -180; deg < 179.99; deg += 7.5) {
      var major = Math.abs(deg) <= 135.01 && Math.abs(deg % MAJOR) < 0.01;
      var a = deg * Math.PI / 180;
      var r1 = major ? 76 : 82, r2 = major ? 96 : 95;
      var line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', (Math.sin(a) * r1).toFixed(2));
      line.setAttribute('y1', (-Math.cos(a) * r1).toFixed(2));
      line.setAttribute('x2', (Math.sin(a) * r2).toFixed(2));
      line.setAttribute('y2', (-Math.cos(a) * r2).toFixed(2));
      line.setAttribute('class', major ? 'pc-tick pc-tick--major' : 'pc-tick');
      line.dataset.deg = deg;
      scale.appendChild(line);
      ticks.push(line);
    }
  })();

  var mod = function (n, m) { return ((n % m) + m) % m; };
  var wrap180 = function (d) { return mod(d + 180, 360) - 180; };

  function setAngle(a, snap) {
    angle = a;
    knob.classList.toggle('is-snapping', !!snap);
    pointer.style.setProperty('--angle', a.toFixed(2) + 'deg');
    // Rozświetlona kreska bieżącego slajdu
    var target = posOf(current), best = null;
    ticks.forEach(function (t) {
      if (!best || Math.abs(+t.dataset.deg - target) < Math.abs(+best.dataset.deg - target)) best = t;
    });
    ticks.forEach(function (t) { t.classList.toggle('pc-tick--on', t === best); });
  }

  function updateAria() {
    var title = slides[current].getAttribute('data-title') || '';
    knob.setAttribute('aria-valuenow', String(current + 1));
    knob.setAttribute('aria-valuetext', 'Slajd ' + (current + 1) + ' z ' + count + (title ? ': ' + title : ''));
    slides.forEach(function (s, i) {
      s.setAttribute('aria-hidden', String(i !== current));
      s.inert = i !== current;
    });
  }

  /* ---------- Przejście między slajdami ---------- */
  function finishRunning() {
    running.forEach(function (a) { try { a.finish(); } catch (e) {} });
    running = [];
  }

  function show(next, dir) {
    next = mod(next, count);
    if (next === current) return;
    finishRunning();

    var from = slides[current];
    var to = slides[next];
    current = next;
    updateAria();

    from.classList.remove('is-active');
    from.classList.add('is-leaving');
    to.classList.add('is-active');

    var done = function () { from.classList.remove('is-leaving'); };

    if (reduced.matches || !to.animate) {
      // Ograniczony ruch: krótkie przenikanie
      if (to.animate) {
        var f = to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease' });
        running.push(f);
        f.onfinish = done;
      } else { done(); }
      return;
    }

    var sign = dir < 0 ? -1 : 1;        // obrót w prawo: nowy slajd wjeżdża od lewej
    var inStart = sign > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';

    var aIn = to.animate(
      [{ clipPath: inStart }, { clipPath: 'inset(0 0 0 0)' }],
      { duration: DURATION, easing: EASE }
    );
    var body = to.querySelector('.pc__body');
    var aBody = body.animate(
      [{ transform: 'translateX(' + (-60 * sign) + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: DURATION * 0.9, delay: DURATION * 0.22, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }
    );
    var media = to.querySelector('.pc__media');
    var aMedia = media.animate(
      [{ transform: 'scale(1.06)' }, { transform: 'none' }],
      { duration: DURATION * 1.3, easing: 'cubic-bezier(.2,.7,.2,1)' }
    );
    var aOut = from.animate(
      [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'translateX(' + (30 * sign) + '%)', filter: 'brightness(0.4)' }],
      { duration: DURATION, easing: EASE }
    );

    running = [aIn, aBody, aMedia, aOut];
    aOut.onfinish = done;
  }

  // Przejście o n slajdów (w pętli), wskaźnik obraca się do pozycji slajdu
  function step(n) {
    if (!n) return;
    var next = mod(current + n, count);
    show(next, n > 0 ? 1 : -1);
    setAngle(posOf(next), true);
  }
  function goTo(i) {
    if (i === current) return;
    show(i, i > current ? 1 : -1);
    setAngle(posOf(i), true);
  }
  var clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };

  /* ---------- Przeciąganie pokrętła ---------- */
  var drag = null;

  function pointerAngle(e) {
    var r = knob.getBoundingClientRect();
    return Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI;
  }

  knob.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    knob.setPointerCapture(e.pointerId);
    knob.classList.add('is-dragging');
    drag = { last: pointerAngle(e), x: e.clientX, y: e.clientY, moved: false };
    setAngle(angle, false);
    pauseAuto();
  });

  knob.addEventListener('pointermove', function (e) {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > CLICK_SLOP) drag.moved = true;
    if (!drag.moved) return;
    var a = pointerAngle(e);
    var delta = wrap180(a - drag.last);
    drag.last = a;
    // Zakres obrotu: od pierwszej do ostatniej pozycji, z lekkim „luzem” na końcach
    var a2 = clamp(angle + delta, posOf(0) - STEP * 0.35, posOf(count - 1) + STEP * 0.35);
    // Przekroczenie połowy kroku = kolejny slajd
    var detent = clamp(Math.round((a2 - START) / STEP), 0, count - 1);
    if (detent !== current) show(detent, detent > current ? 1 : -1);
    setAngle(a2, false);
  });

  function endDrag(e) {
    if (!drag) return;
    knob.classList.remove('is-dragging');
    if (!drag.moved && e.type === 'pointerup') {
      step(1);                                         // kliknięcie: następny slajd
    } else {
      setAngle(posOf(current), true);                  // dociągnięcie do kreski slajdu
    }
    drag = null;
    resumeAuto();
  }
  knob.addEventListener('pointerup', endDrag);
  knob.addEventListener('pointercancel', endDrag);

  /* ---------- Klawiatura ---------- */
  knob.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp') { e.preventDefault(); step(1); }
    else if (k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown') { e.preventDefault(); step(-1); }
    else if (k === 'Home') { e.preventDefault(); goTo(0); }
    else if (k === 'End') { e.preventDefault(); goTo(count - 1); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); step(1); }
  });

  /* ---------- Samoczynna zmiana slajdów ----------
     Tylko gdy sekcja jest widoczna, kursor nie jest nad nią, pokrętło nie ma
     fokusu, karta przeglądarki jest aktywna i nie włączono ograniczenia ruchu. */
  var timer = 0, hovered = false, focused = false, visible = false, held = false;

  function canAuto() { return visible && !hovered && !focused && !held && !document.hidden && !reduced.matches; }
  function schedule() {
    clearTimeout(timer);
    if (canAuto()) timer = setTimeout(function () { step(1); schedule(); }, AUTO_MS);
  }
  function pauseAuto() { held = true; clearTimeout(timer); }
  function resumeAuto() { held = false; schedule(); }

  section.addEventListener('mouseenter', function () { hovered = true; schedule(); });
  section.addEventListener('mouseleave', function () { hovered = false; schedule(); });
  section.addEventListener('focusin', function () { focused = true; schedule(); });
  section.addEventListener('focusout', function () { focused = section.contains(document.activeElement); schedule(); });
  document.addEventListener('visibilitychange', schedule);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      schedule();
    }, { threshold: 0.5 }).observe(section);
  }

  /* ---------- Start ---------- */
  knob.setAttribute('aria-valuemin', '1');
  knob.setAttribute('aria-valuemax', String(count));
  slides.forEach(function (s, i) { s.classList.toggle('is-active', i === 0); });
  setAngle(posOf(0), false);
  updateAria();
})();
