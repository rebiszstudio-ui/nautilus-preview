/* PODSTRONA „WSPÓŁPRACA”
   1. Przechylone zdjęcia prostują się: mysz — CSS (:hover na .cp__visual),
      ekrany dotykowe — gdy zdjęcie jest dobrze widoczne.
   2. Suwak z lupkami − i + pod zdjęciem (wygląd jak w hero).
      Zdjęcie startuje lekko powiększone (środek suwaka), więc można je też zmniejszyć —
      najmniej do 100%, dzięki czemu kadr jest zawsze wypełniony zdjęciem. */
(function () {
  var MIN_ZOOM = 1;            // najmniejsze — pełny kadr (100%)
  var MAX_ZOOM = 1.3;          // największe powiększenie (130%)
  var START = 0.5;             // pozycja startowa suwaka (środek = 115%)
  var STEP = 0.02;             // krok strzałek na klawiaturze

  /* ---------- 1. Prostowanie na ekranach dotykowych ---------- */
  if (!window.matchMedia('(hover: hover)').matches && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle('is-straight', e.isIntersecting); });
    }, { threshold: 0.6 });
    document.querySelectorAll('.cp__media').forEach(function (el) { io.observe(el); });
  }

  /* ---------- 2. Suwaki przybliżenia ---------- */
  document.querySelectorAll('.cp__visual').forEach(function (visual) {
    var slider = visual.querySelector('.cp-zoom__slider');
    var img = visual.querySelector('.cp__media img');
    if (!slider || !img) return;
    ['track', 'fill', 'thumb'].forEach(function (k) {
      var s = document.createElement('span'); s.className = 'cp-zoom__' + k; slider.appendChild(s);
    });
    slider.setAttribute('aria-valuemin', String(MIN_ZOOM * 100));
    slider.setAttribute('aria-valuemax', String(MAX_ZOOM * 100));

    var v = START;             // 0–1 na torze suwaka
    function set(nv) {
      v = Math.min(1, Math.max(0, nv));
      var zoom = MIN_ZOOM + v * (MAX_ZOOM - MIN_ZOOM);
      slider.style.setProperty('--v', v);
      img.style.setProperty('--zoom', zoom);
      var pct = Math.round(zoom * 100);
      slider.setAttribute('aria-valuenow', String(pct));
      slider.setAttribute('aria-valuetext', pct + '%');
    }
    set(START);

    function fromPointer(e) {
      var r = slider.getBoundingClientRect();
      set((e.clientX - r.left) / r.width);
    }
    slider.addEventListener('pointerdown', function (e) {
      slider.setPointerCapture(e.pointerId);
      slider.classList.add('is-dragging');
      visual.classList.add('is-zooming');
      fromPointer(e);
    });
    slider.addEventListener('pointermove', function (e) {
      if (slider.classList.contains('is-dragging')) fromPointer(e);
    });
    function stop() {
      slider.classList.remove('is-dragging');
      visual.classList.remove('is-zooming');
    }
    slider.addEventListener('pointerup', stop);
    slider.addEventListener('pointercancel', stop);

    // Klawiatura: strzałki, Home / End; zdjęcie zostaje proste, póki suwak ma fokus
    slider.addEventListener('keydown', function (e) {
      var map = { ArrowRight: STEP, ArrowUp: STEP, ArrowLeft: -STEP, ArrowDown: -STEP };
      if (e.key in map) { set(v + map[e.key] / (MAX_ZOOM - MIN_ZOOM)); e.preventDefault(); }
      else if (e.key === 'Home') { set(0); e.preventDefault(); }
      else if (e.key === 'End') { set(1); e.preventDefault(); }
    });
    // Przyciski z lupką: − zmniejsza, + powiększa (o 5 punktów procentowych)
    visual.querySelectorAll('.cp-zoom__step').forEach(function (btn) {
      btn.addEventListener('click', function () {
        set(v + Number(btn.dataset.step) * 0.05 / (MAX_ZOOM - MIN_ZOOM));
      });
    });
    visual.addEventListener('focusin', function () { visual.classList.add('is-zooming'); });
    visual.addEventListener('focusout', function () { visual.classList.remove('is-zooming'); });
    slider.addEventListener('focus', function () { visual.classList.add('is-zooming'); });
    slider.addEventListener('blur', function () { visual.classList.remove('is-zooming'); });
  });
})();
