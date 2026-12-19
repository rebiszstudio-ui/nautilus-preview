/* WERSJA MOBILNA (≤ 767 px) — lekkie odpowiedniki ciężkich elementów desktopu.
   Bez 3D i WebGL: przewijane palcem paski (scroll-snap), drobne przejścia CSS.

   1. Hero: karuzela zdjęć z paskami postępu i przyciskiem muzyki
      (zamiast obracanej bryły 3D z pokrętłami — tę uruchamia tylko desktop, js/hero.js)
   2. Marki: stuknięcie w kafelek wysuwa przyciski Cennik / WWW (na telefonie nie ma hovera)
   3. Paski przewijane (Realizacje, Aktualności): cienki wskaźnik położenia pod paskiem

   Aktualności na telefonie buduje js/news.js (pasek kart zamiast galerii WebGL).
   Style: css/mobile.css. */
(function () {
  'use strict';

  var MQ = window.matchMedia('(max-width: 767px)');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ==========================================================
     Wskaźnik położenia pod paskiem przewijanym w poziomie
     ========================================================== */
  function railProgress(rail, host) {
    var bar = el('div', 'm-rail');
    bar.setAttribute('aria-hidden', 'true');
    var thumb = el('i');
    bar.appendChild(thumb);
    (host || rail.parentNode).insertBefore(bar, rail.nextSibling);
    var raf = 0;
    var update = function () {
      raf = 0;
      var max = rail.scrollWidth - rail.clientWidth;
      var size = rail.scrollWidth ? rail.clientWidth / rail.scrollWidth : 1;
      var pos = max > 0 ? rail.scrollLeft / max : 0;
      bar.hidden = size >= 0.999;
      thumb.style.width = (size * 100).toFixed(2) + '%';
      thumb.style.transform = 'translateX(' + (pos * (1 / size - 1) * 100).toFixed(2) + '%)';
    };
    rail.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(rail);
    update();
    return update;
  }
  window.NautilusRailProgress = railProgress;

  /* ==========================================================
     1. HERO — karuzela
     ========================================================== */
  var hero = document.querySelector('[data-nh-hero]');
  var gallery = window.NAUTILUS_HERO_GALLERY || [];
  // Powtórzone zdjęcia (pełna bryła 3D na desktopie) — karuzela pokazuje każde raz
  if (window.NAUTILUS_HERO_UNIQUE) gallery = gallery.slice(0, window.NAUTILUS_HERO_UNIQUE);
  var settings = window.NAUTILUS_HERO_SETTINGS || {};
  if (hero && gallery.length) {
    var DUR = 5600;                      // czas jednego zdjęcia (ms)
    var root = el('div', 'nhm');
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'karuzela');
    root.setAttribute('aria-label', 'Produkty z naszej oferty');
    root.style.setProperty('--dur', DUR + 'ms');

    var track = el('div', 'nhm__track');
    track.tabIndex = 0;
    var slides = gallery.map(function (g, i) {
      var fig = el('figure', 'nhm__slide');
      fig.setAttribute('role', 'group');
      fig.setAttribute('aria-roledescription', 'slajd');
      fig.setAttribute('aria-label', (i + 1) + ' z ' + gallery.length);
      var box = el('div', 'nhm__img');
      var img = el('img');
      img.src = g.webp ? 'assets/hero/optimized/' + g.webp : 'assets/hero/images/' + g.file;
      img.alt = g.alt || '';
      img.width = 900; img.height = 500;
      img.decoding = 'async';
      img.loading = i === 0 ? 'eager' : 'lazy';
      if (g.position) img.style.objectPosition = g.position;
      box.appendChild(img);
      var cap = el('figcaption');
      cap.appendChild(el('span', 'nhm__brand', g.brand || ''));
      if (g.model) cap.appendChild(el('span', 'nhm__model', g.model));
      fig.appendChild(box); fig.appendChild(cap);
      track.appendChild(fig);
      return fig;
    });

    var bar = el('div', 'nhm__bar');
    var count = el('span', 'nhm__count');
    var now = el('b', null, '01');
    count.appendChild(now);
    count.appendChild(document.createTextNode(' / ' + pad(gallery.length)));
    var segs = el('div', 'nhm__segs');
    var segBtns = gallery.map(function (g, i) {
      var b = el('button', 'nhm__seg');
      b.type = 'button';
      b.setAttribute('aria-label', 'Pokaż zdjęcie ' + (i + 1) + ': ' + (g.brand || ''));
      b.appendChild(el('i'));
      b.addEventListener('click', function () { userTouched(); goTo(i); });
      segs.appendChild(b);
      return b;
    });
    var sound = el('button', 'nhm__sound');
    sound.type = 'button';
    sound.setAttribute('aria-pressed', 'false');
    sound.setAttribute('aria-label', 'Włącz muzykę');
    var eq = el('span', 'nhm__eq');
    eq.setAttribute('aria-hidden', 'true');
    for (var k = 0; k < 4; k++) eq.appendChild(el('i'));
    sound.appendChild(eq);
    sound.appendChild(el('span', 'nhm__sound-label', 'Muzyka'));
    bar.appendChild(count); bar.appendChild(segs); bar.appendChild(sound);

    root.appendChild(track); root.appendChild(bar);
    var h1 = hero.querySelector('h1');
    hero.insertBefore(root, h1 ? h1.nextSibling : hero.firstChild);

    var active = -1, visible = false, holdUntil = 0;

    function setActive(i) {
      if (i === active) return;
      active = i;
      slides.forEach(function (s, j) { s.classList.toggle('is-active', j === i); });
      segBtns.forEach(function (b, j) {
        b.classList.toggle('is-done', j < i);
        b.classList.remove('is-run');
        b.setAttribute('aria-current', j === i ? 'true' : 'false');
      });
      void segBtns[i].offsetWidth;        // restart animacji paska postępu
      segBtns[i].classList.add('is-run');
      now.textContent = pad(i + 1);
    }
    function goTo(i) {
      i = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).scrollPaddingLeft || 0), behavior: reduced ? 'auto' : 'smooth' });
      setActive(i);
    }
    function nearest() {
      var x = track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9;
      slides.forEach(function (s, j) {
        var c = s.offsetLeft - track.offsetLeft + s.offsetWidth / 2, d = Math.abs(c - x);
        if (d < bd) { bd = d; best = j; }
      });
      return best;
    }
    var sraf = 0;
    track.addEventListener('scroll', function () {
      if (sraf) return;
      sraf = requestAnimationFrame(function () { sraf = 0; setActive(nearest()); });
    }, { passive: true });

    // Autoodtwarzanie: koniec animacji paska = następne zdjęcie.
    // Wstrzymane, gdy karuzela jest poza ekranem, a na chwilę po dotknięciu.
    function paused() { return !visible || document.hidden || Date.now() < holdUntil; }
    function syncPause() { root.classList.toggle('is-paused', paused()); }
    function userTouched() { holdUntil = Date.now() + 6000; syncPause(); setTimeout(syncPause, 6100); }
    segs.addEventListener('animationend', function (e) {
      if (!e.target.parentNode.classList.contains('is-run') || reduced) return;
      goTo(active + 1);
    });
    track.addEventListener('pointerdown', userTouched, { passive: true });
    track.addEventListener('touchstart', userTouched, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); userTouched(); goTo(active + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); userTouched(); goTo(active - 1); }
    });
    document.addEventListener('visibilitychange', syncPause);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; syncPause(); }, { threshold: 0.3 }).observe(root);
    } else { visible = true; }
    if (reduced) root.classList.add('is-static');
    setActive(0);
    syncPause();

    // Muzyka: jeden przycisk; korektor tańczy, gdy gra.
    var audio = null;
    function describe(playing, failed) {
      sound.classList.toggle('is-on', playing);
      sound.setAttribute('aria-pressed', String(playing));
      sound.setAttribute('aria-label', failed ? 'Muzyka niedostępna' : (playing ? 'Wstrzymaj muzykę' : 'Włącz muzykę'));
    }
    if (!settings.audio) { sound.disabled = true; describe(false, true); }
    sound.addEventListener('click', function () {
      if (!audio) {
        audio = new Audio(settings.audio);
        audio.loop = true;
        audio.volume = Math.min(1, ((settings.volume == null ? 50 : settings.volume) / 100) * 0.9);
        audio.addEventListener('play', function () { describe(true); });
        audio.addEventListener('pause', function () { describe(false); });
        audio.addEventListener('error', function () { sound.disabled = true; describe(false, true); });
      }
      if (audio.paused) audio.play().catch(function () {}); else audio.pause();
    });
    // Desktop i telefon nie grają naraz: po przejściu na szeroki ekran wyciszam wersję mobilną.
    MQ.addEventListener && MQ.addEventListener('change', function (e) { if (!e.matches && audio) audio.pause(); });
  }

  /* ==========================================================
     2. MARKI — stuknięcie odsłania przyciski
     ========================================================== */
  var grid = document.getElementById('brands-grid');
  if (grid) {
    grid.addEventListener('click', function (e) {
      if (!MQ.matches || e.target.closest('a')) return;
      var tile = e.target.closest('.tile');
      if (!tile) return;
      var open = !tile.classList.contains('is-open');
      grid.querySelectorAll('.tile.is-open').forEach(function (t) { t.classList.remove('is-open'); });
      tile.classList.toggle('is-open', open);
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#brands-grid')) grid.querySelectorAll('.tile.is-open').forEach(function (t) { t.classList.remove('is-open'); });
    });
  }

  /* ==========================================================
     3. REALIZACJE — wskaźnik pod paskiem
     ========================================================== */
  var rz = document.querySelector('.rz__grid');
  if (rz) railProgress(rz);
})();
