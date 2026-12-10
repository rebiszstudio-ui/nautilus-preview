/* Sekcja „Marki, które reprezentujemy” — logika (bez zależności) */
(function () {
  'use strict';

  /* ---------- Dane marek (alfabetycznie) ----------
     src  – ścieżka do logo; bez src wyświetla się nazwa tekstem
     w, h – rozmiar logo w kafelku (px)
     cennik, www – adresy przycisków */
  var BRANDS = [
    { name: 'Accuphase',           src: 'assets/logos/accuphase.svg',       w: 216, h: 76,  cennik: '#', www: '#' },
    { name: 'Acoustic Revive',     src: 'assets/logos/acoustic-revive.png', w: 220, h: 20,  cennik: '#', www: '#' },
    { name: 'Avantgarde Acoustic', src: 'assets/logos/avantgarde.png',      w: 139, h: 120, cennik: '#', www: '#' },
    { name: 'Ayon Audio',          src: 'assets/logos/ayon.svg',            w: 166, h: 68,  cennik: '#', www: '#' },
    { name: 'Dynaudio',            src: 'assets/logos/dynaudio.svg',        w: 204, h: 29,  cennik: '#', www: '#' },
    { name: 'Master Crown',        src: 'assets/logos/master-crown.svg',    w: 196, h: 63,  cennik: '#', www: '#' },
    { name: 'Transrotor',          src: 'assets/logos/transrotor.svg',      w: 150, h: 85,  cennik: '#', www: '#' },
    { name: 'Vinnie Rossi',        src: 'assets/logos/vinnie-rossi.svg',    w: 150, h: 58,  cennik: '#', www: '#' }
  ];

  var section = document.getElementById('brands');
  var grid    = document.getElementById('brands-grid');
  var empty   = document.getElementById('brands-empty');
  var finder  = document.getElementById('finder');
  var input   = document.getElementById('brand-search');
  var chev    = document.getElementById('finder-chev');
  var list    = document.getElementById('brand-list');
  var spot    = document.getElementById('spot');

  var query = '';
  var isOpen = false;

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
    shown.forEach(function (b) {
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
      [['Cennik', b.cennik], ['WWW', b.www]].forEach(function (a) {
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
