/* SEKCJA Znajdź dealera — wybór marki, wyszukiwarka, mapa z punktami.
   Dane: js/dealers-data.js. Bez zależności. */
(function () {
  'use strict';

  var section = document.getElementById('dealerzy');
  var DATA = window.NAUTILUS_DEALERS;
  if (!section || !DATA || !DATA.brands || !DATA.brands.length) return;

  var PAGE = 5;                     // przycisków marek na stronę (jak w PDF)
  var LOGO_SCALE = 169 / 204;       // Dynaudio w PDF: 169 px szerokości
  var LOGO_MAX_H = 50;
  var NS = 'http://www.w3.org/2000/svg';

  // Przeliczenie GPS na jednostki mapy (674 × 504). Oparte na skrajnych
  // punktach Polski i obrysie konturu (x 77–563, y 15–482).
  function project(lat, lon) {
    return {
      x: 77 + (lon - 14.123) / (24.146 - 14.123) * 486,
      y: 15 + (54.836 - lat) / (54.836 - 49.002) * 467
    };
  }

  var brands = DATA.brands;
  var chipsEl = section.querySelector('.dl__brands');
  var logoEl = section.querySelector('.dl__logo');
  var pinsEl = section.querySelector('.dl__pins');
  var mapEl = section.querySelector('.dl__map');
  var emptyEl = section.querySelector('.dl__empty');
  var tip = section.querySelector('.dl-tip');
  var live = section.querySelector('.dl__live');

  var current = Math.max(0, brands.findIndex(function (b) { return b.name === DATA.start; }));
  var page = Math.floor(current / PAGE);
  var pages = Math.ceil(brands.length / PAGE);

  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ---------- Przyciski marek ---------- */
  function renderChips(animate) {
    chipsEl.textContent = '';
    brands.slice(page * PAGE, page * PAGE + PAGE).forEach(function (b, k) {
      var i = page * PAGE + k;
      var li = el('li');
      var btn = el('button', 'dl-chip', b.name);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(i === current));
      btn.addEventListener('click', function () { select(i); });
      li.appendChild(btn);
      chipsEl.appendChild(li);
    });
    if (pages > 1) {
      var li = el('li');
      var more = el('button', 'dl-chip dl-chip--more');
      more.type = 'button';
      more.setAttribute('aria-label', 'Pokaż kolejne marki (' + (((page + 1) % pages) + 1) + ' z ' + pages + ')');
      more.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#332e2a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
      more.addEventListener('click', function () {
        page = (page + 1) % pages;
        chipsEl.classList.add('is-paging');
        setTimeout(function () {
          renderChips(true);
          chipsEl.querySelector('.dl-chip--more').focus();
        }, 180);
      });
      li.appendChild(more);
      chipsEl.appendChild(li);
    }
    if (animate) requestAnimationFrame(function () { chipsEl.classList.remove('is-paging'); });
  }

  /* ---------- Logo ---------- */
  function renderLogo(b) {
    logoEl.textContent = '';
    if (b.logo) {
      var img = el('img');
      var h = Math.min(LOGO_MAX_H, (b.h || 30) * LOGO_SCALE);
      img.src = b.logo;
      img.alt = b.name;
      img.height = Math.round(h);
      img.width = Math.round((b.w || 200) / (b.h || 30) * h);
      img.decoding = 'async';
      logoEl.appendChild(img);
    } else {
      logoEl.appendChild(el('span', 'dl__logo-text', b.name));
    }
  }

  /* ---------- Punkty na mapie ---------- */
  function pointOf(d) {
    if (typeof d.x === 'number' && typeof d.y === 'number') return { x: d.x, y: d.y };
    if (typeof d.lat === 'number' && typeof d.lon === 'number') return project(d.lat, d.lon);
    return null;
  }

  function renderPins(b, animate) {
    // Stare punkty gasną, nowe wpadają kolejno
    Array.prototype.forEach.call(pinsEl.querySelectorAll('.dl-pin'), function (p) {
      p.classList.remove('is-in');
      p.classList.add('is-out');
      p.setAttribute('tabindex', '-1');
    });
    var old = Array.prototype.slice.call(pinsEl.children);
    setTimeout(function () { old.forEach(function (n) { n.remove(); }); }, animate ? 300 : 0);

    var list = b.dealers || [];
    list.forEach(function (d, k) {
      var pt = pointOf(d);
      if (!pt) return;
      var wrap = document.createElementNS(NS, 'g');
      wrap.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
      var pin = document.createElementNS(NS, 'g');
      pin.setAttribute('class', 'dl-pin is-in');
      pin.setAttribute('tabindex', '0');
      pin.setAttribute('role', 'button');
      pin.setAttribute('aria-label', (d.name ? d.name + ', ' : '') + d.city);
      pin.style.setProperty('--d', (animate ? 300 + k * 70 : 0) + 'ms');
      pin.innerHTML =
        '<circle class="dl-pin__halo" r="13.5"/>' +
        '<g class="dl-pin__body"><circle class="dl-pin__disc" r="13.5"/><circle class="dl-pin__dot" r="6.5"/></g>';
      pin._dealer = d;
      pin.addEventListener('mouseenter', function () { showTip(pin); });
      pin.addEventListener('mouseleave', hideTip);
      pin.addEventListener('focus', function () { showTip(pin); });
      pin.addEventListener('blur', function (e) { if (!tip.contains(e.relatedTarget)) hideTip(); });
      pin.addEventListener('click', function () { showTip(pin); });
      pin.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showTip(pin); } });
      wrap.appendChild(pin);
      pinsEl.appendChild(wrap);
    });
    emptyEl.hidden = list.length > 0;
  }

  /* ---------- Karta salonu ----------
     Nazwa, adres, e-mail, telefon. Karta zostaje otwarta, gdy kursor przejdzie
     z punktu na nią (żeby kliknąć e-mail lub telefon). */
  var hideTimer = 0;
  var tipPin = null;

  function line(prefix, text, href) {
    var p = el('p', 'dl-tip__line');
    if (prefix) p.appendChild(document.createTextNode(prefix + ' '));
    if (href) {
      var a = el('a', null, text);
      a.href = href;
      p.appendChild(a);
    } else {
      p.appendChild(document.createTextNode(text));
    }
    return p;
  }

  function showTip(pin) {
    clearTimeout(hideTimer);
    var d = pin._dealer;
    var wasOn = tip.classList.contains('is-on') && tipPin === pin;
    tipPin = pin;
    if (!wasOn) {
      tip.textContent = '';
      tip.appendChild(el('p', 'dl-tip__name', d.name || d.city));
      if (d.address) tip.appendChild(line('', d.address + (d.name && d.city && d.address.indexOf(d.city) === -1 ? ', ' + d.city : '')));
      else if (d.name) tip.appendChild(line('', d.city));
      if (d.email) tip.appendChild(line('e-mail.', d.email, 'mailto:' + d.email));
      if (d.phone) tip.appendChild(line('tel.', d.phone, 'tel:' + d.phone.replace(/[^\d+]/g, '')));
      tip.classList.remove('is-on');
      void tip.offsetWidth;                  // restart animacji wejścia przy zmianie punktu
    }
    // Środek punktu w układzie panelu mapy; karta nad nim, dół na wysokości −7 px
    var r = pin.getBoundingClientRect();
    var m = mapEl.getBoundingClientRect();
    var cx = r.left + r.width / 2 - m.left;
    var cy = r.top + r.height / 2 - m.top;
    var half = tip.offsetWidth / 2;
    cx = Math.max(half + 12, Math.min(m.width - half - 12, cx));   // karta nie wychodzi poza panel
    tip.style.left = cx + 'px';
    tip.style.top = (cy - 7) + 'px';
    tip.classList.add('is-on');
  }
  function hideTip(now) {
    clearTimeout(hideTimer);
    var go = function () { tip.classList.remove('is-on'); tipPin = null; };
    if (now === true) go(); else hideTimer = setTimeout(go, 160);
  }
  tip.addEventListener('mouseenter', function () { clearTimeout(hideTimer); });
  tip.addEventListener('mouseleave', hideTip);
  tip.addEventListener('focusin', function () { clearTimeout(hideTimer); });
  tip.addEventListener('focusout', function (e) { if (!tip.contains(e.relatedTarget) && e.relatedTarget !== tipPin) hideTip(); });

  function highlight(d) {
    Array.prototype.forEach.call(pinsEl.querySelectorAll('.dl-pin'), function (p) {
      var on = p._dealer === d;
      p.classList.remove('is-hl');
      if (on) { void p.getBBox(); p.classList.add('is-hl'); showTip(p); }
    });
  }

  /* ---------- Wybór marki ---------- */
  function select(i, opts) {
    opts = opts || {};
    var changed = i !== current;
    current = i;
    var b = brands[i];
    var targetPage = Math.floor(i / PAGE);
    if (targetPage !== page) { page = targetPage; }
    renderChips(false);
    hideTip(true);

    if (changed || opts.force) {
      if (opts.animate === false) {
        renderLogo(b);
      } else {
        logoEl.classList.add('is-changing');
        setTimeout(function () { renderLogo(b); logoEl.classList.remove('is-changing'); }, 260);
      }
      renderPins(b, opts.animate !== false);
      var n = (b.dealers || []).length;
      live.textContent = b.name + ': ' + (n ? n + ' ' + plural(n) + ' na mapie' : 'brak salonów na mapie');
    }
  }
  function plural(n) {
    if (n === 1) return 'salon';
    var d = n % 10, t = n % 100;
    return d >= 2 && d <= 4 && (t < 12 || t > 14) ? 'salony' : 'salonów';
  }

  /* ---------- Wyszukiwarka: marki i salony ---------- */
  var search = section.querySelector('.dl-search');
  var input = section.querySelector('.dl-search__input');
  var chev = section.querySelector('.dl-search__chev');
  var listEl = section.querySelector('.dl-search__list');
  var isOpen = false;

  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l'); }

  function renderList() {
    listEl.textContent = '';
    var q = norm(input.value.trim());
    var tab = isOpen ? 0 : -1;

    var bm = brands.map(function (b, i) { return { b: b, i: i }; })
      .filter(function (o) { return !q || norm(o.b.name).indexOf(q) !== -1; });
    var dm = [];
    if (q) brands.forEach(function (b, i) {
      (b.dealers || []).forEach(function (d) {
        if (norm(d.city).indexOf(q) !== -1 || norm(d.name).indexOf(q) !== -1) dm.push({ b: b, i: i, d: d });
      });
    });

    if (bm.length) {
      listEl.appendChild(el('li', 'dl-search__group', 'Marki'));
      bm.forEach(function (o) {
        var li = el('li');
        var btn = el('button', 'dl-search__item' + (o.i === current ? ' is-active' : ''), o.b.name);
        btn.type = 'button'; btn.tabIndex = tab;
        btn.addEventListener('click', function () { select(o.i); input.value = ''; setOpen(false); input.focus(); });
        li.appendChild(btn); listEl.appendChild(li);
      });
    }
    if (dm.length) {
      listEl.appendChild(el('li', 'dl-search__group', 'Salony'));
      dm.forEach(function (o) {
        var li = el('li');
        var btn = el('button', 'dl-search__item');
        btn.type = 'button'; btn.tabIndex = tab;
        btn.appendChild(document.createTextNode(o.d.name ? o.d.name + ', ' + o.d.city : o.d.city));
        btn.appendChild(el('small', null, o.b.name));
        btn.addEventListener('click', function () {
          var wait = o.i !== current;
          select(o.i);
          input.value = '';
          setOpen(false);
          setTimeout(function () { highlight(o.d); }, wait ? 900 : 0);
        });
        li.appendChild(btn); listEl.appendChild(li);
      });
    }
    if (!bm.length && !dm.length) listEl.appendChild(el('li', 'dl-search__none', 'Brak wyników'));
  }

  function setOpen(v) {
    isOpen = v;
    search.classList.toggle('is-open', v);
    chev.setAttribute('aria-expanded', String(v));
    renderList();
  }

  chev.addEventListener('click', function () { setOpen(!isOpen); });
  input.addEventListener('input', function () { setOpen(true); });
  input.addEventListener('focus', function () { if (input.value) setOpen(true); });
  document.addEventListener('mousedown', function (e) { if (isOpen && !search.contains(e.target)) setOpen(false); });
  search.addEventListener('keydown', function (e) {
    var items = listEl.querySelectorAll('.dl-search__item');
    var i = Array.prototype.indexOf.call(items, document.activeElement);
    if (e.key === 'Escape' && isOpen) { setOpen(false); input.focus(); }
    else if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      if (!isOpen) { setOpen(true); items = listEl.querySelectorAll('.dl-search__item'); }
      items[Math.min(items.length - 1, i + 1)].focus();
    } else if (e.key === 'ArrowUp' && isOpen) {
      e.preventDefault();
      if (i > 0) items[i - 1].focus(); else input.focus();
    } else if (e.key === 'Enter' && document.activeElement === input) {
      e.preventDefault();
      var first = listEl.querySelector('.dl-search__item');
      if (first) first.click();
    }
  });

  /* ---------- Start ---------- */
  renderChips(false);
  select(current, { force: true, animate: false });
  live.textContent = '';
  window.addEventListener('resize', function () { hideTip(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tip.classList.contains('is-on')) hideTip(true); });

  /* ---------- Ekran powitalny („przed kliknięciem”) ----------
     Na starcie sekcja pokazuje kartę „Skontaktuj się z nami” (układ jak newsletter).
     „Skontaktuj się z nami” otwiera e-mail, „Znajdź dealera” odsłania wyszukiwarkę i mapę.
     Linki do #dealerzy w innych miejscach strony (menu, stopka) otwierają mapę od razu. */
  var intro = section.querySelector('.dl-intro');
  if (intro) {
    var finderParts = [section.querySelector('.dl__panel'), mapEl];
    var titleEl = section.querySelector('#dl-title');
    var reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    var OPEN_MS = 1300;

    finderParts.forEach(function (p) { p.inert = true; });
    section.classList.add('is-intro');

    var openFinder = function (animate) {
      if (!section.classList.contains('is-intro')) return;
      finderParts.forEach(function (p) { p.inert = false; });
      intro.inert = true;
      section.classList.remove('is-intro');
      var done = function () { section.classList.remove('is-opening'); intro.hidden = true; };
      if (animate && !reducedMq.matches) {
        section.classList.add('is-opening');
        select(current, { force: true });          // logo i punkty wchodzą na nowo
        setTimeout(done, OPEN_MS);
      } else {
        select(current, { force: true, animate: false });
        done();
      }
      if (titleEl) titleEl.focus({ preventScroll: true });   // fokus nie ginie razem z przyciskiem
    };

    intro.querySelector('.dl-intro__btn--finder').addEventListener('click', function () { openFinder(true); });
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a[href="#dealerzy"]')) openFinder(false);
    });
    if (location.hash === '#dealerzy') openFinder(false);
  }
})();
