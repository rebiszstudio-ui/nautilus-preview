/* NAGŁÓWEK — data i godzina na żywo, pogoda w Krakowie (Open-Meteo), menu mobilne.
   Bez zależności. */
(function () {
  'use strict';

  var header = document.querySelector('[data-sh]');
  if (!header) return;

  /* ---------- Ustawienia ---------- */
  var TZ = 'Europe/Warsaw';           // data i godzina zawsze według czasu polskiego
  var WEATHER = {
    city: 'Kraków',
    lat: 50.0614,
    lon: 19.9366,
    refreshMs: 15 * 60 * 1000,        // odświeżanie co 15 min
    timeoutMs: 6000,                  // po tylu ms uznajemy serwis za niedostępny
    maxAgeMs: 3 * 60 * 60 * 1000,     // zapisany odczyt pokazujemy, jeśli ma mniej niż 3 h
    storageKey: 'nautilus-weather'
  };

  /* ---------- Data i godzina ---------- */
  var dateLong  = header.querySelector('.sh-info__date-long');
  var dateShort = header.querySelector('.sh-info__date-short');
  var timeEl    = header.querySelector('.sh-info__time');

  var fmtLong  = new Intl.DateTimeFormat('pl-PL', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });
  var fmtShort = new Intl.DateTimeFormat('pl-PL', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'numeric' });
  var fmtTime  = new Intl.DateTimeFormat('pl-PL', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
  var fmtIso   = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });

  function renderClock() {
    var now = new Date();
    dateLong.textContent = fmtLong.format(now);    // „wtorek, 11 listopada”
    dateShort.textContent = fmtShort.format(now);  // „wt., 11.11”
    timeEl.textContent = fmtTime.format(now);      // „09:13”
    timeEl.setAttribute('datetime', fmtIso.format(now).replace(' ', 'T'));
  }

  // Odświeżam dokładnie na początku każdej minuty
  function scheduleClock() {
    renderClock();
    setTimeout(scheduleClock, 60000 - (Date.now() % 60000) + 50);
  }
  scheduleClock();

  /* ---------- Pogoda ---------- */
  var weatherItem = header.querySelector('.sh-info__item--weather');
  var weatherTemp = header.querySelector('.sh-info__temp');

  function showTemp(t) {
    weatherTemp.textContent = Math.round(t) + '°C';
    weatherItem.hidden = false;
  }

  function readCache() {
    try {
      var c = JSON.parse(localStorage.getItem(WEATHER.storageKey));
      if (c && typeof c.t === 'number' && Date.now() - c.at < WEATHER.maxAgeMs) return c;
    } catch (e) { /* brak dostępu do localStorage albo uszkodzony wpis */ }
    return null;
  }
  function writeCache(t) {
    try { localStorage.setItem(WEATHER.storageKey, JSON.stringify({ t: t, at: Date.now() })); } catch (e) {}
  }

  function fetchWeather() {
    var url = 'https://api.open-meteo.com/v1/forecast'
      + '?latitude=' + WEATHER.lat + '&longitude=' + WEATHER.lon
      + '&current=temperature_2m&timezone=' + encodeURIComponent(TZ);

    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, WEATHER.timeoutMs);

    fetch(url, ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        var t = data && data.current && data.current.temperature_2m;
        if (typeof t !== 'number' || !isFinite(t)) throw new Error('Brak temperatury w odpowiedzi');
        writeCache(t);
        showTemp(t);
      })
      .catch(function (err) {
        // Serwis niedostępny: zostaje ostatni zapisany odczyt (jeśli świeży),
        // w przeciwnym razie pogoda jest ukryta — nigdy nie pokazujemy zmyślonej wartości.
        if (!readCache()) weatherItem.hidden = true;
        if (window.console) console.warn('Pogoda: nie udało się pobrać danych z Open-Meteo (' + err.message + ').');
      })
      .then(function () { clearTimeout(timer); });
  }

  var cached = readCache();
  if (cached) showTemp(cached.t);
  fetchWeather();
  setInterval(function () { if (!document.hidden) fetchWeather(); }, WEATHER.refreshMs);

  /* ---------- Kolor tekstu menu względem tła pod nim ----------
     Menu jest szklane od początku (css/header.css). Skrypt tylko sprawdza,
     co leży pod paskiem:
     .is-on-dark   — pod menu leży ciemna sekcja: tekst i logo jaśnieją dla czytelności
     Sekcje nie są w żaden sposób oznaczane — kolor tła odczytuję z ich stylów. */
  var nav = header.querySelector('.sh-nav');
  var ticking = false;

  // Pierwszy kolor z tła elementu: background-color, a gdy przezroczysty — z gradientu
  function bgOf(el) {
    var cs = getComputedStyle(el);
    var m = cs.backgroundColor.match(/rgba?\(([^)]+)\)/);
    if (m) {
      var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
      if (p.length < 4 || p[3] > 0.5) return p;
    }
    var g = cs.backgroundImage !== 'none' && cs.backgroundImage.match(/rgba?\(([^)]+)\)/);
    if (g) return g[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
    return null;
  }
  function isDark(rgb) {
    // względna jasność (WCAG); poniżej 0.35 traktuję tło jako ciemne
    var c = rgb.slice(0, 3).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] < 0.35;
  }
  // Co leży pod środkiem menu? Pomijam sam nagłówek.
  function toneUnderNav() {
    var r = nav.getBoundingClientRect();
    var stack = document.elementsFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    for (var i = 0; i < stack.length; i++) {
      if (header.contains(stack[i])) continue;
      for (var el = stack[i]; el && el !== document.documentElement; el = el.parentElement) {
        var rgb = bgOf(el);
        if (rgb) return isDark(rgb);
      }
    }
    return true; // tło strony (body) jest ciemne
  }

  function updateScroll() {
    ticking = false;
    header.classList.toggle('is-on-dark', toneUnderNav());
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateScroll(); // np. po odświeżeniu strony w połowie wysokości

  /* ---------- Menu mobilne ---------- */
  var burger = header.querySelector('.sh-burger');
  var drawer = header.querySelector('.sh-drawer');
  var desktop = window.matchMedia('(min-width: 1100px)');

  function setOpen(open) {
    header.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
    drawer.inert = !open;
  }
  setOpen(false);

  burger.addEventListener('click', function () { setOpen(!header.classList.contains('is-open')); });
  drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('is-open')) { setOpen(false); burger.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (header.classList.contains('is-open') && !header.contains(e.target)) setOpen(false);
  });
  var onChange = function () { if (desktop.matches) setOpen(false); };
  if (desktop.addEventListener) desktop.addEventListener('change', onChange); else desktop.addListener(onChange);
})();
