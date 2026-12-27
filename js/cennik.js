/* ==========================================================
   CENNIK SILTECH — wyszukiwarka modeli i przejścia do serii.
   Szewron rozwija listę modeli, wpisywanie ją zawęża, a wybrany model
   podjeżdża na górę ekranu, pod menu strony.
   Kafelki, nagłówki serii na liście modeli i adres #seria przewijają do serii.
   Treść cennika jest w HTML (cennik-siltech.html) — skrypt tylko ukrywa i pokazuje.
   ========================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var prices = $('[data-cs-prices]');
  var input = $('[data-cs-q]');
  var status = $('[data-cs-status]');
  var topBtn = $('[data-cs-top]');
  var sections = $$('[data-sec]');

  function norm(s) { return s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function plural(n) {
    if (n === 1) return 'pozycja';
    var d = n % 10, h = n % 100;
    return (d >= 2 && d <= 4 && (h < 12 || h > 14)) ? 'pozycje' : 'pozycji';
  }

  function plWtyk(n) {
    if (n === 1) return 'wtyk';
    var d = n % 10, h = n % 100;
    return (d >= 2 && d <= 4 && (h < 12 || h > 14)) ? 'wtyki' : 'wtyków';
  }

  // Licznik: pozycje z cenami; wtyki (opisy złączy) osobno
  function count() {
    var plugs = $$('#wtyki .cs-row').length;
    var shown = $$('.cs-row', prices).length - plugs;
    status.textContent = shown + ' ' + plural(shown) + ' · ' + plugs + ' ' + plWtyk(plugs);
  }

  // Wysokość przyklejonego nagłówka strony (--nh-offset)
  function navOffset() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nh-offset')) || 0; }

  function setHash(id) {
    if (history.replaceState) history.replaceState(null, '', id ? '#' + id : location.pathname + location.search);
  }

  // Link #seria: pokaż cały cennik i przewiń do tej serii
  function goTo(sec) {
    input.value = '';
    mark(null);
    setHash(sec.id);
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- Wyszukiwarka modeli ---------- */
  var box = $('[data-cs-search]');
  var chev = $('[data-cs-chev]');
  var list = $('[data-cs-models]');
  var opts = [];      // pozycje aktualnie na liście
  var active = -1;
  var found = null;   // wiersz wybranego modelu

  function txt(el) { return el ? el.textContent.trim() : ''; }
  function el(cls, text) { var d = document.createElement('div'); d.className = cls; d.textContent = text; return d; }

  // Najniższa cena w wierszu, np. „od 4 690 zł”
  function priceOf(row) {
    var card = $('.cl-card__price', row);
    if (card) return card.lastChild.textContent.trim();
    var cells = $$('.cl-td-price', row).map(txt).filter(function (t) { return /\d/.test(t); });
    if (!cells.length) return '';
    var num = function (t) { return parseFloat(t.replace(/[^\d,]/g, '').replace(',', '.')); };
    var min = cells.reduce(function (a, b) { return num(b) < num(a) ? b : a; });
    return (cells.length > 1 ? 'od ' : '') + min;
  }

  var models = [];
  sections.forEach(function (sec) {
    var series = txt($('.cl-sec__title', sec));
    $$('.cs-cat', sec).forEach(function (cat) {
      $$('.cs-row', cat).forEach(function (row) {
        var name = txt($('.cl-name, .cl-card__name, .cl-plug__name', row));
        models.push({
          row: row, series: series, name: name, key: norm(name), q: row.getAttribute('data-q') || '',
          info: [txt($('.cl-cat__title', cat)), txt($('.cl-type, .cl-card__type', row)), $$('.cl-attr', row).map(txt).join(', ')].filter(Boolean).join(' · '),
          price: priceOf(row)
        });
      });
    });
  });

  function render(query) {
    var q = norm(query.trim());
    var words = q.split(/\s+/).filter(Boolean);
    var hits = models.filter(function (m) { return words.every(function (w) { return m.q.indexOf(w) !== -1; }); });
    // Najpierw trafienia w nazwę modelu, dopiero gdy ich brak — w opis
    if (words.length) {
      var byName = hits.filter(function (m) { return words.every(function (w) { return m.key.indexOf(w) !== -1; }); });
      if (byName.length) hits = byName;
    }
    list.textContent = '';
    opts = [];
    var last = '';
    hits.forEach(function (m, i) {
      if (m.series !== last) {
        last = m.series;
        var g = el('cl-models__g', last);
        g.addEventListener('click', function () { setOpen(false); goTo(m.row.closest('[data-sec]')); });
        list.appendChild(g);
      }
      var o = el('cl-opt', '');
      o.id = 'cs-opt-' + i;
      o.setAttribute('role', 'option');
      o.setAttribute('aria-selected', 'false');
      o.appendChild(el('cl-opt__name', m.name));
      o.appendChild(el('cl-opt__price', m.price));
      o.appendChild(el('cl-opt__info', m.info));
      o.addEventListener('click', function () { choose(m); });
      list.appendChild(o);
      opts.push({ el: o, m: m });
    });
    if (!hits.length) list.appendChild(el('cl-models__none', 'Nie ma takiego modelu w cenniku. Sprawdź nazwę albo zapytaj nas o wycenę.'));

    // Podświetl najlepsze trafienie: dokładna nazwa, potem początek nazwy, potem pierwsze
    var best = -1;
    if (q && opts.length) {
      best = 0;
      var start = opts.findIndex(function (o) { return o.m.key.indexOf(q) === 0; });
      var exact = opts.findIndex(function (o) { return o.m.key === q; });
      if (start !== -1) best = start;
      if (exact !== -1) best = exact;
    }
    list.scrollTop = 0;
    setActive(best);
  }

  function setActive(i) {
    if (opts[active]) { opts[active].el.classList.remove('is-active'); opts[active].el.setAttribute('aria-selected', 'false'); }
    active = i;
    var o = opts[i];
    if (!o) { input.removeAttribute('aria-activedescendant'); return; }
    o.el.classList.add('is-active');
    o.el.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', o.el.id);
    // przewijam samą listę, nie stronę
    var top = o.el.offsetTop - 40, bottom = o.el.offsetTop + o.el.offsetHeight;
    if (i === 0) list.scrollTop = 0;
    else if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }

  function setOpen(open) {
    list.hidden = !open;
    input.setAttribute('aria-expanded', String(open));
    chev.setAttribute('aria-expanded', String(open));
    chev.setAttribute('aria-label', open ? 'Zwiń listę modeli' : 'Pokaż listę modeli');
    // Za mało miejsca pod polem: podsuń pole pod menu strony
    if (open && window.innerHeight - box.getBoundingClientRect().bottom < Math.min(460, window.innerHeight * 0.58)) scrollToEl(box, 20);
  }

  function scrollToEl(node, gap) {
    window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY - navOffset() - gap, behavior: 'smooth' });
  }

  function mark(row) {
    if (found) found.classList.remove('is-found');
    found = row;
    if (row) row.classList.add('is-found');
  }

  // Wybrany model podjeżdża na górę, tuż pod menu (i pod nagłówek tabeli z długościami)
  function choose(m) {
    setOpen(false);
    input.value = m.name;
    input.blur();
    mark(m.row);
    var head = m.row.tagName === 'TR' && $('thead', m.row.closest('table'));
    scrollToEl(m.row, head && head.offsetHeight ? head.offsetHeight : 16);
  }

  chev.addEventListener('click', function () {
    if (!list.hidden) { setOpen(false); return; }
    render('');
    setOpen(true);
    if (window.matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true });
  });
  input.addEventListener('input', function () {
    if (!input.value.trim()) { setOpen(false); mark(null); return; }
    render(input.value);
    setOpen(true);
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (list.hidden) { render(input.value); setOpen(true); return; }
      if (opts.length) setActive((active + (e.key === 'ArrowDown' ? 1 : active < 1 ? opts.length - Math.max(active, 0) - 1 : -1)) % opts.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (list.hidden && input.value.trim()) render(input.value);
      if (opts[active]) choose(opts[active].m);
    } else if (e.key === 'Escape') {
      if (!list.hidden) { e.preventDefault(); setOpen(false); } else { input.value = ''; mark(null); }
    } else if (e.key === 'Tab') setOpen(false);
  });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) setOpen(false); });

  // Kafelki serii i inne linki #seria
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var sec = id && document.getElementById(id);
    if (sec && sec.hasAttribute('data-sec')) { e.preventDefault(); goTo(sec); }
  });
  function fromHash() {
    var id = location.hash.slice(1);
    var sec = id && document.getElementById(id);
    if (sec && sec.hasAttribute('data-sec')) goTo(sec);
  }
  window.addEventListener('hashchange', fromHash);

  // „/” przenosi do wyszukiwarki
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.matches && e.target.matches('input, textarea, select, [contenteditable]')) return;
    e.preventDefault(); input.focus();
  });

  /* ---------- Na górę ---------- */
  var ticking = false;
  function onScroll() {
    ticking = false;
    var nearEnd = window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 140;
    topBtn.classList.toggle('is-on', window.scrollY > window.innerHeight * 1.2 && !nearEnd);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  topBtn.hidden = false;
  topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  count();
  fromHash();
})();
