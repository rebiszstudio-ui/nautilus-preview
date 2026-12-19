/* ANIMACJE PRZY PRZEWIJANIU — Intersection Observer.
   Każdy element animuje się raz, przy pierwszym wejściu w widok.
   Elementy wchodzące razem (np. rząd kafelków) pojawiają się kolejno co 120 ms.
   Hero, nagłówek strony, pokrętła i elementy z własnymi animacjami są pominięte.

   Parametry: przesunięcie 20–28 px, czas 900 ms,
   easing cubic-bezier(0.22, 1, 0.36, 1) (w css/reveal.css). */
(function () {
  'use strict';

  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var STAGGER = 120;      // ms między elementami wchodzącymi razem
  var MAX_STAGGER = 5;    // dłuższe serie nie czekają w nieskończoność

  /* Co animować — w kolejności na stronie.
     y: przesunięcie startowe (px). Nagłówki 20, treść 24, zdjęcia i kafle 28. */
  var GROUPS = [
    // Marki
    { sel: '#brands .brands__title > span', y: 20 },
    { sel: '#brands .brands__cta, #brands .finder', y: 24 },
    { sel: '#brands .tile', y: 28 },

    // Aktualności
    { sel: '#aktualnosci .nw__title > span', y: 20 },
    { sel: '#aktualnosci .nw-btn', y: 24 },
    { sel: '#aktualnosci .nw__filters > li, #aktualnosci .nw-toggle', y: 20 },
    { sel: '#aktualnosci .nw-gallery', y: 28 },

    // Polecamy — cała karuzela jako jeden blok (slajdami steruje featured.js), potem pokrętło
    { sel: '#polecamy .pc__slides', y: 28 },
    { sel: '#polecamy .pc-knob', y: 20, delay: 240 },

    // Dealerzy (logo i punkty mapy mają własne animacje — pomijam)
    { sel: '#dealerzy .dl__title > span', y: 20 },
    { sel: '#dealerzy .dl__lead, #dealerzy .dl-search, #dealerzy .dl-intro__btn', y: 24 },
    { sel: '#dealerzy .dl__brands', y: 24 },
    { sel: '#dealerzy .dl__svg', y: 28 },

    // Realizacje
    { sel: '#realizacje .rz__title > span', y: 20 },
    { sel: '#realizacje .rz__lead, #realizacje .rz-btn', y: 24 },
    { sel: '#realizacje .rz-tile', y: 28 },

    // Cennik — elementy panelu (tła zmienia pricing.js)
    { sel: '#cennik .cn__title, #cennik .cn-btn, #cennik .cn__text, #cennik .cn-slider', y: 24 },

    // Odsłuchy i pokazy
    { sel: '#wydarzenia .ev__title > span', y: 20 },
    { sel: '#wydarzenia .ev-btn', y: 24 },
    { sel: '#wydarzenia .ev__list > li', y: 24 },

    // Newsletter
    { sel: '#newsletter .nl__card', y: 28 },
    { sel: '#newsletter .nl__title > span', y: 20, delay: 120 },
    { sel: '#newsletter .nl__lead, #newsletter .nl__form', y: 24, delay: 240 },

    // Stopka
    // Podstrona „Współpraca”
    { sel: '.cp__title > span', y: 20 },
    { sel: '.cp__text, .cp__btn', y: 24 },
    { sel: '.cp__media, .cp-zoom', y: 28 },

    { sel: '.ft__brand, .ft__col', y: 24 },
    // Dolny pasek leży przy samym końcu strony — bez ujemnego marginesu,
    // inaczej nigdy nie wszedłby w obszar obserwacji i zostałby niewidoczny
    { sel: '.ft__bottom', y: 20, edge: true }
  ];

  var io = new IntersectionObserver(onEnter, {
    rootMargin: '0px 0px -8% 0px',   // start tuż przed tym, jak element jest dobrze widoczny
    threshold: 0.12
  });
  var ioEdge = new IntersectionObserver(onEnter, { threshold: 0 });

  GROUPS.forEach(function (g) {
    Array.prototype.forEach.call(document.querySelectorAll(g.sel), function (el) {
      if (el.classList.contains('rv') || el.closest('.nh, .sh')) return;
      el.classList.add('rv');
      el.style.setProperty('--rv-y', g.y + 'px');
      if (g.delay) el.dataset.rvBase = g.delay;
      el.rvIo = g.edge ? ioEdge : io;
      el.rvIo.observe(el);
    });
  });

  function onEnter(entries) {
    // Elementy wchodzące w tej samej chwili — od góry do dołu, od lewej do prawej
    var visible = entries.filter(function (e) { return e.isIntersecting; })
      .map(function (e) { return e.target; })
      .sort(function (a, b) {
        var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        return Math.abs(ra.top - rb.top) > 8 ? ra.top - rb.top : ra.left - rb.left;
      });

    visible.forEach(function (el, i) {
      el.rvIo.unobserve(el);                              // tylko pierwsze wejście
      var delay = (+el.dataset.rvBase || 0) + Math.min(i, MAX_STAGGER) * STAGGER;
      el.style.setProperty('--rv-delay', delay + 'ms');
      el.classList.add('rv-in');
      el.classList.remove('rv');
      el.addEventListener('animationend', function done(e) {
        if (e.target !== el || e.animationName !== 'rv-in') return;   // animacje dzieci pomijam
        el.removeEventListener('animationend', done);
        el.classList.remove('rv-in');
        el.style.removeProperty('--rv-y');
        el.style.removeProperty('--rv-delay');
        delete el.dataset.rvBase;
      });
    });
  }
})();
