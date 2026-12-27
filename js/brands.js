/* Sekcja „Marki, które reprezentujemy” — logika (bez zależności) */
(function () {
  'use strict';

  /* ---------- Dane marek (alfabetycznie) ----------
     src  – ścieżka do logo (białe na przezroczystym tle); bez src wyświetla się nazwa tekstem
     Logo nowych marek wycięte ze zrzutów listy marek — warto podmienić na pliki od producentów (SVG/PNG).
     w, h – rozmiar logo w kafelku (px)
     cennik, www – adresy przycisków */
  var BRANDS = [
    { name: 'Accuphase',                 src: 'assets/logos/accuphase.svg',              w: 216, h:  76, cennik: '#', www: '#' },
    { name: 'Acoustic Revive',           src: 'assets/logos/acoustic-revive.png',        w: 220, h:  20, cennik: '#', www: '#' },
    { name: 'Acoustic Zen',              src: 'assets/logos/acoustic-zen.png',           w: 186, h:  25, cennik: '#', www: '#' },
    { name: 'Acrolink',                  src: 'assets/logos/acrolink.png',               w: 179, h:  34, cennik: '#', www: '#' },
    { name: 'Analog Relax',              src: 'assets/logos/analog-relax.png',           w: 165, h:  53, cennik: '#', www: '#' },
    { name: 'Audia Flight',              src: 'assets/logos/audia-flight.png',           w: 199, h:  71, cennik: '#', www: '#' },
    { name: 'Audio Desk Systeme Gläss',  src: 'assets/logos/audio-desk-systeme-glass.png', w:  80, h: 105, cennik: '#', www: '#' },
    { name: 'Audio Reveal',              src: 'assets/logos/audio-reveal.png',           w: 192, h:  28, cennik: '#', www: '#' },
    { name: 'Aura',                      src: 'assets/logos/aura.png',                   w: 141, h:  53, cennik: '#', www: '#' },
    { name: 'Avantgarde Acoustic',       src: 'assets/logos/avantgarde.png',             w: 139, h: 120, cennik: '#', www: '#' },
    { name: 'Avantgarde Acoustic G3',    src: 'assets/logos/avantgarde-acoustic-g3.png', w: 120, h: 133, cennik: '#', www: '#' },
    { name: 'Ayon Audio',                src: 'assets/logos/ayon.svg',                   w: 166, h:  68, cennik: '#', www: '#' },
    { name: 'Base',                      src: 'assets/logos/base.png',                   w: 126, h:  74, cennik: '#', www: '#' },
    { name: 'Block',                     src: 'assets/logos/block.png',                  w: 164, h:  59, cennik: '#', www: '#' },
    { name: 'Boenicke Audio',            src: 'assets/logos/boenicke-audio.png',         w: 157, h:  39, cennik: '#', www: '#' },
    { name: 'Castle',                    src: 'assets/logos/castle.png',                 w: 139, h:  90, cennik: '#', www: '#' },
    { name: 'Chario',                    src: 'assets/logos/chario.png',                 w: 120, h:  45, cennik: '#', www: '#' },
    { name: 'Circle Labs',               src: 'assets/logos/circle-labs.png',            w: 162, h: 113, cennik: '#', www: '#' },
    { name: 'Crosszone',                 src: 'assets/logos/crosszone.png',              w: 178, h:  60, cennik: '#', www: '#' },
    { name: 'Crystal Cable',             src: 'assets/logos/crystal-cable.png',          w: 193, h:  66, cennik: '#', www: '#' },
    { name: 'Dynaudio',                  src: 'assets/logos/dynaudio.svg',               w: 204, h:  29, cennik: '#', www: '#' },
    { name: 'Dynaudio Car',              src: 'assets/logos/dynaudio-car.png',           w: 189, h:  24, cennik: '#', www: '#' },
    { name: 'Estelon',                   src: 'assets/logos/estelon.png',                w: 143, h: 115, cennik: '#', www: '#' },
    { name: 'Fonè',                      src: 'assets/logos/fone.png',                   w: 151, h:  62, cennik: '#', www: '#' },
    { name: 'Fonestar',                  src: 'assets/logos/fonestar.png',               w: 181, h:  35, cennik: '#', www: '#' },
    { name: 'Glanz',                     src: 'assets/logos/glanz.png',                  w: 179, h:  24, cennik: '#', www: '#' },
    { name: 'Graham',                    src: 'assets/logos/graham.png',                 w: 126, h: 101, cennik: '#', www: '#' },
    { name: 'Heed',                      src: 'assets/logos/heed.png',                   w: 151, h:  39, cennik: '#', www: '#' },
    { name: 'Hoody',                     src: 'assets/logos/hoody.png',                  w: 179, h:  84, cennik: '#', www: '#' },
    { name: 'Kirmuss Audio',             src: 'assets/logos/kirmuss-audio.png',          w: 190, h:  98, cennik: '#', www: '#' },
    { name: 'Kondo',                     src: 'assets/logos/kondo.png',                  w:  90, h: 129, cennik: '#', www: '#' },
    { name: 'Leben',                     src: 'assets/logos/leben.png',                  w: 160, h:  55, cennik: '#', www: '#' },
    { name: 'Lumen White',               src: 'assets/logos/lumen-white.png',            w: 169, h:  32, cennik: '#', www: '#' },
    { name: 'Master Crown',              src: 'assets/logos/master-crown.svg',           w: 196, h:  63, cennik: 'cennik-siltech.html#master-crown', www: '#' },
    { name: 'Music Hall',                src: 'assets/logos/music-hall.png',             w: 179, h:  35, cennik: '#', www: '#' },
    { name: 'My Sonic Lab',              src: 'assets/logos/my-sonic-lab.png',           w: 179, h:  48, cennik: '#', www: '#' },
    { name: 'No Vibration',              src: 'assets/logos/no-vibration.png',           w: 176, h:  48, cennik: '#', www: '#' },
    { name: 'Octave',                    src: 'assets/logos/octave.png',                 w: 157, h:  39, cennik: '#', www: '#' },
    { name: 'Oyaide',                    src: 'assets/logos/oyaide.png',                 w: 160, h:  31, cennik: '#', www: '#' },
    { name: 'Phasemation',               src: 'assets/logos/phasemation.png',            w: 175, h:  34, cennik: '#', www: '#' },
    { name: 'Phonar',                    src: 'assets/logos/phonar.png',                 w: 109, h: 108, cennik: '#', www: '#' },
    { name: 'Rekkord Audio',             src: 'assets/logos/rekkord-audio.png',          w: 189, h:  57, cennik: '#', www: '#' },
    { name: 'Rubicon',                   src: 'assets/logos/rubicon.png',                w: 176, h:  45, cennik: '#', www: '#' },
    { name: 'Russound',                  src: 'assets/logos/russound.png',               w: 182, h:  45, cennik: '#', www: '#' },
    { name: 'Sforzato',                  src: 'assets/logos/sforzato.png',               w: 182, h: 122, cennik: '#', www: '#' },
    { name: 'Shelter',                   src: 'assets/logos/shelter.png',                w: 181, h:  84, cennik: '#', www: '#' },
    { name: 'Sikora',                    src: 'assets/logos/sikora.png',                 w: 190, h:  88, cennik: '#', www: '#' },
    { name: 'Silent Angel',              src: 'assets/logos/silent-angel.png',           w: 116, h:  99, cennik: '#', www: '#' },
    { name: 'Siltech',                   src: 'assets/logos/siltech.png',                w: 132, h: 102, cennik: 'cennik-siltech.html', www: '#' },
    { name: 'Stockfisch',                src: 'assets/logos/stockfisch.png',             w: 176, h:  45, cennik: '#', www: '#' },
    { name: 'Transrotor',                src: 'assets/logos/transrotor.svg',             w: 150, h:  85, cennik: '#', www: '#' },
    { name: 'Vinnie Rossi',              src: 'assets/logos/vinnie-rossi.svg',           w: 150, h:  58, cennik: '#', www: '#' },
    { name: 'Vovox',                     src: 'assets/logos/vovox.png',                  w: 154, h:  53, cennik: '#', www: '#' },
    { name: 'ZYX',                       src: 'assets/logos/zyx.png',                    w: 109, h:  46, cennik: '#', www: '#' }
  ];
  // Kolejność alfabetyczna niezależnie od kolejności wpisów powyżej
  BRANDS.sort(function (x, y) { return x.name.localeCompare(y.name, 'pl'); });

  var section = document.getElementById('brands');
  // Podstrona cenniki.html: <section id="brands" data-mode="cenniki"> — wszystkie marki od razu, tylko przycisk „Cennik”
  var priceMode = section.dataset.mode === 'cenniki';
  var grid    = document.getElementById('brands-grid');
  var empty   = document.getElementById('brands-empty');
  var finder  = document.getElementById('finder');
  var input   = document.getElementById('brand-search');
  var chev    = document.getElementById('finder-chev');
  var list    = document.getElementById('brand-list');
  var spot    = document.getElementById('spot');

  var more    = document.getElementById('brands-more');
  var toggle  = document.getElementById('brands-toggle');
  var allCta  = document.getElementById('brands-all');

  var query = '';
  var isOpen = false;
  var expanded = priceMode;          // czy widać wszystkie marki (na starcie 3 rzędy)
  var ROWS = 3, ROWS_MOBILE = 5; // ile rzędów widać przed rozwinięciem

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function matches(b) { return !query || b.name.toLowerCase().indexOf(query.trim().toLowerCase()) !== -1; }

  /* ---------- Kafelki ---------- */
  function renderTiles() {
    grid.textContent = '';
    var shown = BRANDS.filter(matches);
    // Bez wyszukiwania i przed rozwinięciem: tylko pierwsze rzędy
    var limit = (!query.trim() && !expanded) ? collapsedCount() : Infinity;
    more.hidden = priceMode || query.trim() !== '' || BRANDS.length <= collapsedCount();
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Zwiń listę marek' : 'Pokaż wszystkie marki (' + BRANDS.length + ')';
    shown.slice(0, limit).forEach(function (b) {
      var tile = el('article', 'tile');
      tile.setAttribute('aria-label', b.name);
      var logo = el('div', 'tile__logo');
      if (b.src) {
        var img = el('img');
        img.src = b.src; img.alt = b.name; img.width = b.w; img.height = b.h;
        img.loading = 'lazy'; img.decoding = 'async';
        logo.appendChild(img);
      } else {
        logo.appendChild(el('span', 'tile__name', b.name));
      }
      var actions = el('div', 'tile__actions');
      (priceMode ? [['Cennik', b.cennik]] : [['Cennik', b.cennik], ['WWW', b.www]]).forEach(function (a) {
        var link = el('a', 'tile__btn');
        link.href = a[1] || '#';
        link.setAttribute('aria-label', a[0] + ' – ' + b.name);
        link.appendChild(el('span', null, a[0]));
        actions.appendChild(link);
      });
      tile.appendChild(logo); tile.appendChild(actions);
      grid.appendChild(tile);
    });
    empty.hidden = shown.length > 0;
    empty.textContent = shown.length ? '' : 'Nie znaleziono marki „' + query + '”.';
  }

  // Ile kafelków mieści się w pierwszych rzędach przy bieżącej liczbie kolumn
  function cols() {
    var t = getComputedStyle(grid).gridTemplateColumns;
    return t && t !== 'none' ? t.split(' ').length : 4;
  }
  function collapsedCount() {
    var c = cols();
    return c * (c <= 2 ? ROWS_MOBILE : ROWS);
  }
  function setExpanded(v, scroll) {
    var wasExpanded = expanded;
    expanded = v;
    renderTiles();
    if (wasExpanded && !v) scrollToEl(section);
    if (scroll) scrollToEl(grid);
  }
  // Przewinięcie z uwzględnieniem stałego nagłówka (tekst nie chowa się pod złotą linią)
  function scrollToEl(el) {
    var off = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - off, behavior: 'smooth' });
  }
  toggle.addEventListener('click', function () { setExpanded(!expanded); });
  if (allCta) allCta.addEventListener('click', function (e) {
    e.preventDefault();
    if (query) setQuery('');
    setExpanded(true, true);
  });
  // Zmiana liczby kolumn (obrót telefonu, zmiana okna) → nowa liczba kafelków w zwiniętym widoku
  var lastCols = cols();
  window.addEventListener('resize', function () {
    var c = cols();
    if (c !== lastCols) { lastCols = c; if (!expanded) renderTiles(); }
  });

  /* ---------- Rozwijana lista ---------- */
  function renderList() {
    list.textContent = '';
    var cur = query.trim().toLowerCase();
    var tab = isOpen ? 0 : -1;
    if (cur) {
      var liAll = el('li');
      var all = el('button', 'finder__item finder__item--all', 'Pokaż wszystkie marki');
      all.type = 'button'; all.tabIndex = tab;
      all.addEventListener('click', function () { setQuery(''); setOpen(false); input.focus(); });
      liAll.appendChild(all); list.appendChild(liAll);
    }
    var seen = {};
    var items = BRANDS.filter(function (b) {
      if (seen[b.name]) return false; seen[b.name] = true; return matches(b);
    });
    items.forEach(function (b) {
      var li = el('li');
      var btn = el('button', 'finder__item' + (b.name.toLowerCase() === cur ? ' is-active' : ''), b.name);
      btn.type = 'button'; btn.tabIndex = tab;
      btn.addEventListener('click', function () { setQuery(b.name); setOpen(false); input.focus(); });
      li.appendChild(btn); list.appendChild(li);
    });
    if (!items.length) list.appendChild(el('li', 'finder__none', 'Brak wyników'));
  }

  function setOpen(v) {
    isOpen = v;
    finder.classList.toggle('is-open', v);
    chev.setAttribute('aria-expanded', String(v));
    renderList();
  }
  function setQuery(v) {
    query = v; input.value = v;
    renderTiles(); renderList();
  }

  chev.addEventListener('click', function () { setOpen(!isOpen); });
  input.addEventListener('input', function () { query = input.value; renderTiles(); setOpen(true); });
  document.addEventListener('mousedown', function (e) {
    if (isOpen && !finder.contains(e.target)) setOpen(false);
  });
  finder.addEventListener('keydown', function (e) {
    var items = list.querySelectorAll('.finder__item');
    var i = Array.prototype.indexOf.call(items, document.activeElement);
    if (e.key === 'Escape' && isOpen) { setOpen(false); input.focus(); }
    else if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      if (!isOpen) { setOpen(true); items = list.querySelectorAll('.finder__item'); items[0].focus(); return; }
      items[Math.min(items.length - 1, i + 1)].focus();
    } else if (e.key === 'ArrowUp' && isOpen) {
      e.preventDefault();
      if (i > 0) items[i - 1].focus(); else input.focus();
    }
  });

  /* ---------- Światło spotowe za kursorem ---------- */
  var cur = { x: 50, y: 40 }, tgt = { x: 50, y: 40 }, raf = 0;
  function tick() {
    cur.x += (tgt.x - cur.x) * 0.12;
    cur.y += (tgt.y - cur.y) * 0.12;
    spot.style.setProperty('--sx', cur.x.toFixed(2) + '%');
    spot.style.setProperty('--sy', cur.y.toFixed(2) + '%');
    raf = (Math.abs(tgt.x - cur.x) > 0.05 || Math.abs(tgt.y - cur.y) > 0.05) ? requestAnimationFrame(tick) : 0;
  }
  function pos(e) {
    var r = section.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 };
  }
  section.addEventListener('mouseenter', function (e) {
    var p = pos(e); cur.x = tgt.x = p.x; cur.y = tgt.y = p.y;
    if (!raf) raf = requestAnimationFrame(tick);
    spot.classList.add('is-on');
  });
  section.addEventListener('mousemove', function (e) {
    var p = pos(e); tgt.x = p.x; tgt.y = p.y;
    if (!raf) raf = requestAnimationFrame(tick);
  });
  section.addEventListener('mouseleave', function () { spot.classList.remove('is-on'); });

  renderTiles();
  renderList();
})();
