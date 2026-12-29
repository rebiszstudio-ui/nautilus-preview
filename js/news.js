/* SEKCJA Premiery, testy, nagrody i wydarzenia — galeria 3D (desktop) i karuzela (telefon).
   Kategorie: Wszystkie · Nowości · Testy / Recenzje · Nagrody · Wydarzenia · Informacje.
   Zawsze widać 4 najnowsze wpisy wybranej kategorii („Wszystkie” = ze wszystkich).
   Po wybraniu konkretnej kategorii pojawia się „Zobacz wszystkie”, prowadzący do pełnego spisu.

   Desktop: zakrzywiony korytarz wystawowy (Three.js) — karta kategorii, 4 obrazy,
   a dla konkretnej kategorii karta „Zobacz wszystkie”. Po zmianie kategorii korytarz
   się przebudowuje. Sterowanie: przeciąganie, gest poziomy, strzałki, przyciski ← →.
   Widok „Lista” = pełny spis wszystkich wpisów (działa też bez WebGL).
   Telefon (≤ 767 px): przewijana karuzela kart, bez WebGL.

   Three.js wczytuje się dopiero, gdy sekcja zbliża się do ekranu. */
(function () {
  'use strict';

  var section = document.getElementById('aktualnosci');
  if (!section) return;

  /* ===================== DANE =====================
     Działy: kolejność = kolejność na ścianie i przycisków.
     Wpis:
       c       id działu
       title   tytuł
       brand   marka
       date    data RRRR-MM-DD
       img     zdjęcie (ścieżka względem index.html)
       ratio   proporcje ramy na ścianie, szerokość / wysokość (np. 1.6 poziome, 0.8 pionowe)
       lead    zajawka (karta wpisu)
       text    dalszy opis (karta wpisu)
       href    adres pełnego wpisu (przycisk „Czytaj więcej”)
     UWAGA: poniższe wpisy są PRZYKŁADOWE — podmień je na prawdziwe. */
  var SECTIONS = [
    { id: 'nowosci', name: 'Nowości' },
    { id: 'testy', name: 'Testy / Recenzje' },
    { id: 'nagrody', name: 'Nagrody' },
    { id: 'wydarzenia', name: 'Wydarzenia' },
    { id: 'informacje', name: 'Informacje' }
  ];
  var ALL = { id: 'all', name: 'Wszystkie' };
  var SHOW = 4;                 // ile najnowszych wpisów pokazujemy
  // Adres pełnego spisu (podstrona „Wiedza i aktualności”). Kategoria dochodzi jako ?kategoria=…
  // Puste = pełny spis na tej stronie: desktop otwiera widok „Lista”, telefon rozwija karuzelę.
  var ALL_URL = '';

  var NEWS = [
    { c: 'nowosci', title: 'Nowy przedwzmacniacz Accuphase dostępny w Polsce', brand: 'Accuphase', date: '2026-08-04',
      img: 'assets/news/news-01.png', ratio: 1.34, href: '#',
      lead: 'Najnowszy przedwzmacniacz japońskiej manufaktury trafił do salonów naszych dealerów.',
      text: 'Urządzenie można już odsłuchać w wybranych salonach w całej Polsce. Dane techniczne i cenę znajdziesz w aktualnym cenniku.' },
    { c: 'nowosci', title: 'Vinnie Rossi Brama w ofercie Nautilus', brand: 'Vinnie Rossi', date: '2026-07-22',
      img: 'assets/hero/optimized/hero-01.webp', ratio: 1.6, href: '#',
      lead: 'Wzmacniacz z charakterystycznym wskaźnikiem wychyłowym dołącza do naszej oferty.',
      text: 'Brama łączy klasyczną formę z nowoczesnym zasilaniem. Pierwsze egzemplarze są już dostępne u autoryzowanych dealerów.' },
    { c: 'nowosci', title: 'Silent Angel H1, nowe źródło sieciowe', brand: 'Silent Angel', date: '2026-06-15',
      img: 'assets/hero/optimized/hero-05.webp', ratio: 1.6, href: '#',
      lead: 'Kompaktowe źródło strumieniowe z dużym pokrętłem głośności, zaprojektowane do systemów stereo.',
      text: 'H1 obsługuje popularne serwisy strumieniowe i biblioteki sieciowe. Szczegóły konfiguracji podpowie Ci najbliższy dealer.' },

    { c: 'testy', title: 'Recenzja kolumn podłogowych Dynaudio w Audio', brand: 'Dynaudio', date: '2026-07-29',
      img: 'assets/news/news-02.png', ratio: 1.34, href: '#',
      lead: 'Redakcja sprawdziła kolumny podłogowe Dynaudio w warunkach domowego salonu.',
      text: 'Pełną recenzję znajdziesz na stronie magazynu. Kolumny możesz odsłuchać w salonach partnerskich.' },
    { c: 'testy', title: 'Audia Flight Strumento n°8 w teście', brand: 'Audia Flight', date: '2026-07-10',
      img: 'assets/polecamy/audia-flight.jpg', ratio: 1.0, href: '#',
      lead: 'Włoska końcówka mocy w długim teście odsłuchowym.',
      text: 'Recenzenci przyjrzeli się dynamice, kontroli basu i kulturze pracy wzmacniacza. Link do pełnego testu znajdziesz w treści wpisu.' },
    { c: 'testy', title: 'Kolumny tubowe Avantgarde w odsłuchu redakcyjnym', brand: 'Avantgarde Acoustic', date: '2026-06-02',
      img: 'assets/polecamy/kolumny-tubowe.jpg', ratio: 1.1, href: '#',
      lead: 'Tubowe kolumny Avantgarde Acoustic odwiedziły pokój odsłuchowy redakcji.',
      text: 'Wysoka skuteczność i charakterystyczna forma. O wrażeniach z odsłuchu przeczytasz w pełnym wpisie.' },

    { c: 'nagrody', title: 'Gramofon Transrotor z nagrodą', brand: 'Transrotor', date: '2026-07-29',
      img: 'assets/hero/optimized/hero-02.webp', ratio: 1.6, href: '#',
      lead: 'Gramofon Transrotor został wyróżniony przez jury branżowe.',
      text: 'Nagroda podkreśla precyzję wykonania i stabilność napędu. Pełne uzasadnienie jury znajdziesz w treści wpisu.' },
    { c: 'nagrody', title: 'Wyróżnienie dla kabli Master Crown', brand: 'Master Crown', date: '2026-05-18',
      img: 'assets/hero/optimized/hero-04.webp', ratio: 1.6, href: '#',
      lead: 'Kable Master Crown docenione za jakość wykonania i neutralność brzmienia.',
      text: 'Okablowanie dostępne jest w kilku długościach i zakończeniach. W doborze pomoże Ci dealer.' },
    { c: 'nagrody', title: 'Ayon Audio wśród wyróżnionych marek roku', brand: 'Ayon Audio', date: '2026-04-20',
      img: 'assets/realizacje/wzmacniacz.jpg', ratio: 1.6, href: '#',
      lead: 'Lampowe konstrukcje Ayon Audio znalazły się w gronie wyróżnionych marek.',
      text: 'Szczegóły wyróżnienia i nagrodzone modele opisujemy w pełnym wpisie.' },

    { c: 'wydarzenia', title: 'Ceremonia słuchania w Muzeum Sztuki i Techniki Japońskiej Manggha', brand: 'Kondo', date: '2026-07-12',
      img: 'assets/hero/optimized/hero-03.webp', ratio: 1.6, href: '#',
      lead: 'Wieczór z lampowymi wzmacniaczami Kondo w przestrzeni muzeum Manggha.',
      text: 'Relację z wydarzenia i zdjęcia z ceremonii znajdziesz w pełnym wpisie.' },
    { c: 'wydarzenia', title: 'Wieczór odsłuchowy z gramofonami Transrotor', brand: 'Transrotor', date: '2026-06-20',
      img: 'assets/realizacje/gramofon-gitara.jpg', ratio: 1.6, href: '#',
      lead: 'Spotkanie przy winylach w salonie partnerskim, z prezentacją gramofonów Transrotor.',
      text: 'Termin, miejsce i zapisy na kolejne spotkania znajdziesz w kalendarzu wydarzeń.' },
    { c: 'informacje', title: 'Nowy cennik na sezon 2026/2027', brand: 'Nautilus', date: '2026-09-01',
      img: 'assets/cennik/cennik-2.jpg', ratio: 1.6, href: '#cennik',
      lead: 'Aktualizujemy cennik wszystkich marek z naszej oferty.',
      text: 'Nowe ceny obowiązują od 1 września. Aktualną wersję pobierzesz w sekcji Cennik.' },
    { c: 'informacje', title: 'Układ XMOS XU-316 w nowych przetwornikach', brand: 'XMOS', date: '2026-05-08',
      img: 'assets/hero/optimized/hero-06.webp', ratio: 1.6, href: '#',
      lead: 'Nowa generacja układów USB trafia do przetworników dostępnych w naszej ofercie.',
      text: 'Wyjaśniamy, co zmienia się dla użytkowników i których urządzeń dotyczy nowość.' }
  ];

  /* ===================== USTAWIENIA ===================== */
  var THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  var C = {
    bg: '#0f0e0d', gold: '#d6b27a', goldDeep: '#a98654', cream: '#ece6de', muted: '#9a9188',
    head: 'Montserrat, sans-serif', body: 'Montserrat, sans-serif'
  };
  var R_OUT = 30, R_IN = 13, WALL_H = 10, EYE = 3.4, CAM_R = 21.5, LOOK_AHEAD = 0.34, FOCUS_D = 0.36;

  /* ===================== POMOCNICZE ===================== */
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var fmtDate = function (iso) { var p = iso.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; };
  var sectionOf = function (id) { return id === ALL.id ? ALL : SECTIONS.find(function (s) { return s.id === id; }); };
  var byDate = function (a, b) { return a.date < b.date ? 1 : -1; };
  // Wpisy kategorii od najnowszego; limit = ile wziąć (domyślnie SHOW)
  var newest = function (cat, limit) {
    var list = NEWS.filter(function (n) { return cat === ALL.id || n.c === cat; }).sort(byDate);
    return limit === Infinity ? list : list.slice(0, limit || SHOW);
  };
  var plural = function (n) {
    if (n === 1) return 'wpis';
    var d = n % 10, t = n % 100;
    return d >= 2 && d <= 4 && (t < 12 || t > 14) ? 'wpisy' : 'wpisów';
  };
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cat = ALL.id;             // wybrana kategoria
  var vis = newest(cat);        // widoczne wpisy (4 najnowsze)

  // Kolejność: działy, a w nich od najnowszego
  var items = [];
  SECTIONS.forEach(function (s) {
    NEWS.filter(function (n) { return n.c === s.id; })
      .sort(function (a, b) { return a.date < b.date ? 1 : -1; })
      .forEach(function (n) { items.push(n); });
  });

  /* ===================== ELEMENTY ===================== */
  var gallery = section.querySelector('.nw-gallery');
  var stage = section.querySelector('.nw-stage');
  var canvas = section.querySelector('.nw-gl');
  var loader = section.querySelector('.nw-loader');
  var nowTitle = section.querySelector('.nw-now__title');
  var cIdx = section.querySelector('.nw-count__now');
  var pill = section.querySelector('.nw-pill');
  var listEl = section.querySelector('.nw-list');
  var modal = section.querySelector('.nw-modal');
  var chips = Array.prototype.slice.call(section.querySelectorAll('.nw-chip'));
  var toggles = Array.prototype.slice.call(section.querySelectorAll('.nw-toggle button'));
  var moreBtn = section.querySelector('.nw-more');
  var countAll = section.querySelector('.nw-count__all');

  /* ===================== WIDOK LISTY (działa zawsze) ===================== */
  var listOpen = false;
  function buildList() {
    listEl.textContent = '';
    SECTIONS.forEach(function (s, si) {
      var group = items.filter(function (it) { return it.c === s.id; });
      if (!group.length) return;
      var sec = el('section', 'nw-list__sec');
      sec.dataset.col = s.id;
      var h = el('h3');
      h.appendChild(el('span', 'nw-mono', pad(si + 1)));
      h.appendChild(document.createTextNode(s.name));
      sec.appendChild(h);
      var grid = el('div', 'nw-list__grid');
      group.forEach(function (it) {
        var card = el('button', 'nw-lcard');
        card.type = 'button';
        var th = el('span', 'nw-lcard__th');
        var img = el('img');
        img.src = it.img; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
        th.appendChild(img);
        card.appendChild(th);
        card.appendChild(el('span', 'nw-lcard__t', it.title));
        card.appendChild(el('small', 'nw-mono', it.brand + ' · ' + fmtDate(it.date)));
        card.addEventListener('click', function () { openModal(items.indexOf(it)); });
        grid.appendChild(card);
      });
      sec.appendChild(grid);
      listEl.appendChild(sec);
    });
  }
  function setView(v) {
    listOpen = v === 'list';
    toggles.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); });
    if (listOpen && !listEl.childElementCount) buildList();
    listEl.classList.toggle('is-on', listOpen);
    listEl.inert = !listOpen;
    if (listOpen) setHover(-1);
    wake();
  }
  toggles.forEach(function (b) { b.addEventListener('click', function () { setView(b.dataset.v); }); });
  listEl.inert = true;

  /* ===================== KARTA WPISU ===================== */
  var mMedia = modal.querySelector('.nw-modal__media');
  var mTag = modal.querySelector('.nw-modal__tag');
  var mTitle = modal.querySelector('.nw-modal__title');
  var mMeta = modal.querySelector('.nw-modal__meta');
  var mLead = modal.querySelector('.nw-modal__lead');
  var mText = modal.querySelector('.nw-modal__text');
  var mMore = modal.querySelector('.nw-mbtn--more');
  var mCount = modal.querySelector('.nw-mcount');
  var modalOpen = false, modalIdx = -1, returnFocus = null, modalSeq = items;
  modal.inert = true;

  function openModal(i) {
    var it = items[i];
    if (!modalOpen) returnFocus = document.activeElement;
    modalIdx = i; modalOpen = true; setHover(-1);
    mMedia.textContent = '';
    var img = el('img');
    img.src = it.img; img.alt = it.title; img.decoding = 'async';
    mMedia.appendChild(img);
    var s = sectionOf(it.c);
    // Strzałki w karcie przechodzą po tym, co widać: 4 wpisy w galerii/karuzeli albo pełny spis w liście
    modalSeq = (!listOpen && vis.indexOf(it) >= 0) ? vis : items;
    var pos = modalSeq.indexOf(it);
    mTag.textContent = s.name + ' · ' + pad(pos + 1);
    mTitle.textContent = it.title;
    mMeta.textContent = '';
    [it.brand, fmtDate(it.date)].forEach(function (t) { mMeta.appendChild(el('span', null, t)); });
    mLead.textContent = it.lead || '';
    mText.textContent = it.text || '';
    mMore.href = it.href || '#';
    mCount.textContent = pad(pos + 1) + ' / ' + pad(modalSeq.length);
    modal.inert = false;
    modal.classList.add('is-on');
    if (gl && itemSlot[i] != null) goSlot(itemSlot[i]);
    modal.querySelector('.nw-modal__close').focus({ preventScroll: true });
  }
  function closeModal() {
    if (!modalOpen) return;
    modalOpen = false;
    modal.classList.remove('is-on');
    modal.inert = true;
    if (returnFocus && document.contains(returnFocus)) returnFocus.focus({ preventScroll: true });
  }
  function stepModal(d) {
    var seq = modalSeq, k = seq.indexOf(items[modalIdx]);
    openModal(items.indexOf(seq[(k + d + seq.length) % seq.length]));
  }
  modal.querySelector('.nw-modal__close').addEventListener('click', closeModal);
  modal.querySelector('.nw-mprev').addEventListener('click', function () { stepModal(-1); });
  modal.querySelector('.nw-mnext').addEventListener('click', function () { stepModal(1); });
  modal.querySelectorAll('.nw-modal__actions a').forEach(function (a) { a.addEventListener('click', closeModal); });
  modal.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
    else if (e.key === 'ArrowRight') stepModal(1);
    else if (e.key === 'ArrowLeft') stepModal(-1);
  });

  /* ===================== TELEFON: pasek kart zamiast galerii 3D =====================
     Na ekranach ≤ 767 px galeria WebGL się nie wczytuje. Przyciski działów
     filtrują przewijany w poziomie pasek kart; stuknięcie otwiera kartę wpisu. */
  var MQ = window.matchMedia('(max-width: 767px)');
  var isMobile = function () { return MQ.matches; };
  var mWrap = el('div', 'nw-m');
  var mRail = el('div', 'nw-m__rail');
  mRail.setAttribute('aria-label', 'Najnowsze wpisy z wybranej kategorii');
  mWrap.appendChild(mRail);
  section.querySelector('.nw__bar').after(mWrap);
  var updateRail = window.NautilusRailProgress ? window.NautilusRailProgress(mRail, mWrap) : function () {};
  var mCol = null;

  // Pasek pod karuzelą: licznik · wskaźnik położenia · strzałki
  var mBar = el('div', 'nw-m__bar');
  var mNow = el('b', null, '01'), mAll = el('span', null, '03');
  var mCount = el('span', 'nw-m__count nw-mono');
  mCount.setAttribute('aria-hidden', 'true');
  mCount.appendChild(mNow); mCount.appendChild(document.createTextNode(' / ')); mCount.appendChild(mAll);
  var mPrev = el('button', 'nw-m__arrow'), mNext = el('button', 'nw-m__arrow');
  mPrev.innerHTML = '<svg class="i-arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6"/></svg>'; mNext.innerHTML = '<svg class="i-arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
  mPrev.type = mNext.type = 'button';
  mPrev.setAttribute('aria-label', 'Poprzedni wpis');
  mNext.setAttribute('aria-label', 'Następny wpis');
  var mArrows = el('div', 'nw-m__arrows');
  mArrows.appendChild(mPrev); mArrows.appendChild(mNext);
  mBar.appendChild(mCount);
  var mRailLine = mWrap.querySelector('.m-rail');
  if (mRailLine) mBar.appendChild(mRailLine);
  mBar.appendChild(mArrows);
  mWrap.appendChild(mBar);

  // Karuzela: sama przewija się co kilka sekund; dotyk, strzałki lub otwarta karta ją wstrzymują.
  var M_DELAY = 4500, mIdx = 0, mHold = 0, mVisible = false;
  var mCards = function () { return mRail.querySelectorAll('.nw-mcard'); };
  function mMark(i) {
    var cards = mCards();
    mIdx = i;
    cards.forEach(function (c, j) { c.classList.toggle('is-active', j === i); });
    mNow.textContent = pad(i + 1);
    mAll.textContent = pad(cards.length);
  }
  function mGo(i) {
    var cards = mCards();
    if (!cards.length) return;
    i = (i + cards.length) % cards.length;
    var padL = parseFloat(getComputedStyle(mRail).paddingLeft) || 0;
    mRail.scrollTo({ left: cards[i].offsetLeft - padL, behavior: reduced ? 'auto' : 'smooth' });
    mMark(i);
  }
  function mNearest() {
    var cards = mCards(), max = mRail.scrollWidth - mRail.clientWidth;
    if (!cards.length) return 0;
    if (mRail.scrollLeft >= max - 2) return cards.length - 1;
    var padL = parseFloat(getComputedStyle(mRail).paddingLeft) || 0, best = 0, bd = 1e9;
    cards.forEach(function (c, j) { var d = Math.abs(c.offsetLeft - padL - mRail.scrollLeft); if (d < bd) { bd = d; best = j; } });
    return best;
  }
  var mRaf = 0;
  mRail.addEventListener('scroll', function () {
    if (mRaf) return;
    mRaf = requestAnimationFrame(function () { mRaf = 0; var n = mNearest(); if (n !== mIdx) mMark(n); });
  }, { passive: true });
  var mTouched = function () { mHold = Date.now() + 7000; };
  mRail.addEventListener('touchstart', mTouched, { passive: true });
  mRail.addEventListener('pointerdown', mTouched, { passive: true });
  mPrev.addEventListener('click', function () { mTouched(); mGo(mIdx - 1); });
  mNext.addEventListener('click', function () { mTouched(); mGo(mIdx + 1); });
  if (!reduced) setInterval(function () {
    if (isMobile() && mVisible && !modalOpen && !document.hidden && Date.now() > mHold) mGo(mIdx + 1);
  }, M_DELAY);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { mVisible = en[0].isIntersecting; }, { threshold: 0.5 }).observe(mRail);
  }

  function renderMobile(id, full) {
    var key = id + (full ? ':full' : '');
    if (key === mCol) return;
    mCol = key;
    mRail.classList.remove('is-in');
    mRail.textContent = '';
    mRail.scrollLeft = 0;
    var n = 0;
    newest(id, full ? Infinity : SHOW).forEach(function (it) {
      var i = items.indexOf(it);
      var card = el('button', 'nw-mcard');
      card.type = 'button';
      card.style.setProperty('--d', (n++ * 70) + 'ms');
      var th = el('span', 'nw-mcard__img');
      var img = el('img');
      img.src = it.img; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      th.appendChild(img);
      card.appendChild(th);
      card.appendChild(el('span', 'nw-mcard__meta nw-mono', it.brand + ' · ' + fmtDate(it.date)));
      card.appendChild(el('span', 'nw-mcard__t', it.title));
      card.appendChild(el('span', 'nw-mcard__more nw-mono', 'Czytaj'));
      card.addEventListener('click', function () { openModal(i); });
      mRail.appendChild(card);
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { mRail.classList.add('is-in'); }); });
    mMark(0);
    mHold = Date.now() + 2000;       // po zmianie działu chwila na rozejrzenie się
    updateRail();
  }

  /* ===================== KATEGORIE (przyciski) ===================== */
  function markChip(id) {
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.col === id)); });
  }
  function allUrl(id) { return ALL_URL ? ALL_URL + (id === ALL.id ? '' : (ALL_URL.indexOf('?') < 0 ? '?' : '&') + 'kategoria=' + id) : '#aktualnosci'; }
  function updateMore() {
    // „Zobacz wszystkie” tylko po wybraniu konkretnej kategorii
    moreBtn.hidden = cat === ALL.id;
    moreBtn.href = allUrl(cat);
    moreBtn.textContent = 'Zobacz wszystkie';
    moreBtn.setAttribute('aria-label', 'Zobacz wszystkie wpisy: ' + sectionOf(cat).name);
    countAll.textContent = pad(vis.length);
  }
  function scrollListTo(id) {
    var t = id === ALL.id ? null : listEl.querySelector('[data-col="' + id + '"]');
    listEl.scrollTo({ top: t ? t.offsetTop - 12 : 0, behavior: reduced ? 'auto' : 'smooth' });
  }
  // Pełny spis kategorii: zewnętrzna podstrona (ALL_URL) albo na tej stronie
  function showAll(e) {
    if (ALL_URL) return;                         // zwykły link — przeglądarka przejdzie sama
    if (e) e.preventDefault();
    if (isMobile()) { renderMobile(cat, true); moreBtn.hidden = true; return; }
    setView('list');
    scrollListTo(cat);
  }
  function setCategory(id) {
    cat = id;
    vis = newest(id);
    markChip(id);
    updateMore();
    if (isMobile()) renderMobile(id);
    if (listOpen) scrollListTo(id);
    if (gl) buildSlots(true);
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { setCategory(c.dataset.col); }); });
  moreBtn.addEventListener('click', showAll);

  /* ===================== GALERIA 3D ===================== */
  var gl = null;                        // renderer Three.js; null = tylko lista
  var slots = [], frames = [], itemSlot = [], glow = null, lin = null;
  var scene, camera, renderer, ray, mouse;
  var theta = 0, target = 0, hovered = -1, lastCol = null, lastNo = null;
  var running = false, visible = false, rafId = 0, lastT = 0;

  function fallbackToList() {
    loader.classList.add('is-off');
    section.querySelector('.nw-toggle').hidden = true;
    section.querySelectorAll('.nw-ui').forEach(function (u) { u.hidden = true; });
    setView('list');
  }

  function setHover(si) {
    hovered = si;
    canvas.classList.toggle('is-hover', si >= 0);
    pill.classList.toggle('is-on', si >= 0 && !dragging);
  }

  // --- rysowanie na płótnach ---
  function wrapLines(ctx, text, maxW, maxLines) {
    var words = text.split(' '), lines = [], cur = '';
    words.forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
    });
    lines.push(cur);
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      var last = lines[maxLines - 1];
      while (ctx.measureText(last + '…').width > maxW && last.length) last = last.slice(0, -1);
      lines[maxLines - 1] = last.replace(/\s+$/, '') + '…';
    }
    return lines;
  }

  function drawPoster(ctx, W, H, it) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#2a2622'); g.addColorStop(1, '#121110');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = C.gold; ctx.font = '500 ' + (W * 0.03) + 'px ' + C.body;
    ctx.fillText(it.brand.toUpperCase(), W * 0.07, H * 0.14);
    ctx.fillStyle = C.cream; ctx.font = '700 ' + (W * 0.065) + 'px ' + C.head;
    wrapLines(ctx, it.title, W * 0.86, 4).forEach(function (l, k) { ctx.fillText(l, W * 0.07, H * 0.32 + k * W * 0.08); });
  }

  function drawCover(ctx, W, H, img) {
    var k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    ctx.drawImage(img, (W - img.naturalWidth * k) / 2, (H - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
  }

  // Karta na ścianie: kategoria (początek korytarza) albo „Zobacz wszystkie” (koniec)
  function drawCard(ctx, W, H, s) {
    var more = s.kind === 'more';
    var g = ctx.createLinearGradient(0, 0, 0, H);
    if (more) { g.addColorStop(0, '#e2c79a'); g.addColorStop(0.55, '#c9a76f'); g.addColorStop(1, '#a98654'); }
    else { g.addColorStop(0, '#24211e'); g.addColorStop(1, '#141210'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = more ? 'rgba(26,23,20,.35)' : 'rgba(214,178,122,.55)'; ctx.lineWidth = 2;
    ctx.strokeRect(W * 0.05, W * 0.05, W * 0.9, H - W * 0.1);
    var ink = more ? '#1a1714' : C.cream, accent = more ? '#3a2f22' : C.gold;
    ctx.fillStyle = accent; ctx.font = '500 ' + (W * 0.045) + 'px ' + C.body;
    ctx.fillText(more ? 'PEŁNY SPIS' : (s.col.id === ALL.id ? 'PREMIERY · TESTY · NAGRODY' : 'KATEGORIA'), W * 0.12, H * 0.16);
    ctx.fillRect(W * 0.12, H * 0.2, W * 0.12, 2);
    ctx.fillStyle = ink; ctx.font = '700 ' + (W * 0.12) + 'px ' + C.head;
    wrapLines(ctx, more ? 'Zobacz wszystkie' : s.col.name, W * 0.76, 3).forEach(function (l, k) { ctx.fillText(l, W * 0.12, H * 0.38 + k * W * 0.14); });
    ctx.fillStyle = more ? '#3a2f22' : C.muted; ctx.font = '500 ' + (W * 0.04) + 'px ' + C.body;
    var bottom = more ? s.col.name : s.count + ' ' + (s.count === 1 ? 'najnowszy' : 'najnowsze') + ' ' + plural(s.count);
    bottom = bottom.toUpperCase();
    ctx.fillText(bottom, W * 0.12, H * 0.86);
    /* strzałka rysowana linią, bo Montserrat nie ma znaku → */
    var ax = W * 0.14 + ctx.measureText(bottom).width, ay = H * 0.86 - W * 0.014, al = W * 0.042, ah = W * 0.014;
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = Math.max(1.5, W * 0.004);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + al, ay);
    ctx.moveTo(ax + al - ah, ay - ah); ctx.lineTo(ax + al, ay); ctx.lineTo(ax + al - ah, ay + ah); ctx.stroke();
  }

  function drawCaption(ctx, W, H, it, no) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.cream; ctx.font = '700 ' + (H * 0.15) + 'px ' + C.head;
    var lines = wrapLines(ctx, it.title, W, 2);
    lines.forEach(function (l, k) { ctx.fillText(l, 0, H * 0.18 + k * H * 0.19); });
    var y = H * 0.18 + lines.length * H * 0.19 + H * 0.06;
    ctx.fillStyle = C.muted; ctx.font = '500 ' + (H * 0.1) + 'px ' + C.body;
    ctx.fillText((it.brand + ' · ' + fmtDate(it.date)).toUpperCase(), 0, y);
    ctx.fillStyle = C.gold;
    ctx.fillText((pad(no) + ' · ' + sectionOf(it.c).name).toUpperCase(), 0, y + H * 0.16);   // kategoria wpisu
  }

  function gradTex(stops) {
    var c = document.createElement('canvas'); c.width = 4; c.height = 256;
    var g = c.getContext('2d'), gr = g.createLinearGradient(0, 256, 0, 0);
    stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }
  function glowTex() {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var g = c.getContext('2d'), gr = g.createRadialGradient(128, 110, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,214,160,.55)');
    gr.addColorStop(0.45, 'rgba(214,178,122,.18)');
    gr.addColorStop(1, 'rgba(214,178,122,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  // --- budowa sceny ---
  function buildScene() {
    var T = THREE;
    // Kolory z CSS (sRGB) przeliczam na liniowe, jak oczekuje renderer — inaczej ciemne tony szarzeją.
    lin = function (hex) { return new T.Color(hex).convertSRGBToLinear(); };
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    gl = renderer;
    scene = new T.Scene();
    scene.background = new T.Color(C.bg);
    scene.fog = new T.Fog(lin(C.bg), 10, 50);
    camera = new T.PerspectiveCamera(52, 16 / 9, 0.1, 200);
    ray = new T.Raycaster(); mouse = new T.Vector2();

    // ściany, podłoga, sufit — ciepła czerń
    var outer = new T.Mesh(new T.CylinderGeometry(R_OUT, R_OUT, WALL_H, 160, 1, true),
      new T.MeshBasicMaterial({ map: gradTex([[0, '#0b0a09'], [0.07, '#191715'], [0.42, '#25221f'], [1, '#121110']]), side: T.BackSide }));
    outer.position.y = WALL_H / 2; scene.add(outer);
    var inner = new T.Mesh(new T.CylinderGeometry(R_IN, R_IN, WALL_H, 120, 1, true),
      new T.MeshBasicMaterial({ map: gradTex([[0, '#0a0908'], [0.1, '#161412'], [1, '#1c1a17']]) }));
    inner.position.y = WALL_H / 2; scene.add(inner);
    var floor = new T.Mesh(new T.RingGeometry(R_IN, R_OUT, 160, 1), new T.MeshBasicMaterial({ color: lin('#0d0c0b'), side: T.DoubleSide }));
    floor.rotation.x = -Math.PI / 2; scene.add(floor);
    var ceil = new T.Mesh(new T.RingGeometry(R_IN, R_OUT, 160, 1), new T.MeshBasicMaterial({ color: lin('#121110'), side: T.DoubleSide }));
    ceil.rotation.x = Math.PI / 2; ceil.position.y = WALL_H; scene.add(ceil);
    // złote listwy świetlne wzdłuż ściany: przy podłodze i pod sufitem
    [[0.02, R_OUT - 0.7, R_OUT - 0.55, 0.75], [WALL_H - 0.02, R_OUT - 0.5, R_OUT - 0.4, 0.4]].forEach(function (s) {
      var strip = new T.Mesh(new T.RingGeometry(s[1], s[2], 200, 1),
        new T.MeshBasicMaterial({ color: lin(C.gold), side: T.DoubleSide, transparent: true, opacity: s[3] }));
      strip.rotation.x = -Math.PI / 2; strip.position.y = s[0]; scene.add(strip);
    });

    glow = glowTex();
    buildSlots(false);
  }

  // Sloty na ścianie dla wybranej kategorii: karta kategorii, 4 wpisy,
  // a dla konkretnej kategorii karta „Zobacz wszystkie”. Stare sloty są usuwane.
  var STEP = Math.PI * 2 / 10;           // stały odstęp: ramy blisko siebie niezależnie od ich liczby
  function disposeSlot(s) {
    scene.remove(s.group);
    s.group.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) { if (o.material.map && o.material.map !== glow) o.material.map.dispose(); o.material.dispose(); }
    });
  }
  function buildSlots(animate) {
    var T = THREE;
    slots.forEach(disposeSlot);
    slots = []; frames = []; itemSlot = [];
    setHover(-1);
    var col = sectionOf(cat);
    slots.push({ kind: 'section', col: col, count: vis.length });
    vis.forEach(function (it, k) { slots.push({ kind: 'item', item: it, idx: items.indexOf(it), col: col, no: k + 1 }); });
    if (cat !== ALL.id) slots.push({ kind: 'more', col: col });

    slots.forEach(function (s, si) {
      var a = -si * STEP; s.angle = a;
      var g = new T.Group();
      var rr = R_OUT - 0.08;
      g.position.set(rr * Math.cos(a), 0, rr * Math.sin(a)); g.lookAt(0, 0, 0);
      scene.add(g); s.group = g;

      var w, h, cv, ctx, tex;
      if (s.kind !== 'item') {
        w = 3; h = 3.8;
        cv = document.createElement('canvas'); cv.width = 540; cv.height = 684;
        ctx = cv.getContext('2d'); drawCard(ctx, 540, 684, s);
      } else {
        var it = s.item, r = it.ratio || 1.5;
        if (r >= 1) { w = Math.min(6.2, 4.6 * r); h = w / r; } else { h = 5; w = h * r; }
        cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 / r);
        ctx = cv.getContext('2d'); drawPoster(ctx, cv.width, cv.height, it);
        itemSlot[s.idx] = si;
        (function (ctx2, cv2) {
          var im = new Image();
          im.decoding = 'async';
          im.onload = function () { drawCover(ctx2, cv2.width, cv2.height, im); if (s.tex) s.tex.needsUpdate = true; wake(); };
          im.src = it.img;
        })(ctx, cv);
      }
      s.canvas = cv; s.ctx = ctx; s.w = w; s.h = h;

      tex = new T.CanvasTexture(cv);
      tex.encoding = T.sRGBEncoding;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      var y = s.kind === 'item' ? EYE + 0.75 : EYE + 0.5;

      // ciepła plama światła nad ramą (jak reflektor galeryjny)
      var halo = new T.Mesh(new T.PlaneGeometry(w * 2.1, h * 2.2), new T.MeshBasicMaterial({
        map: glow, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: s.kind === 'section' ? 0.35 : 0.6 }));
      halo.position.set(0, y + h * 0.18, 0.01); g.add(halo);
      // cienka złota rama
      var edge = new T.Mesh(new T.PlaneGeometry(w + 0.07, h + 0.07), new T.MeshBasicMaterial({ color: lin(s.kind === 'section' ? '#3a332b' : '#a88a5a') }));
      edge.position.set(0, y, 0.05); g.add(edge); s.edge = edge;

      var mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }));
      mesh.position.set(0, y, 0.06); mesh.userData = { si: si }; g.add(mesh);
      s.mesh = mesh; s.tex = tex; s.baseZ = 0.06; s.lift = 0;
      frames.push(mesh);

      if (s.kind === 'item') {
        var cc = document.createElement('canvas'); cc.width = 720; cc.height = 240;
        drawCaption(cc.getContext('2d'), 720, 240, s.item, s.no);
        var ct = new T.CanvasTexture(cc); ct.encoding = T.sRGBEncoding;
        var cap = new T.Mesh(new T.PlaneGeometry(3.6, 1.2), new T.MeshBasicMaterial({ map: ct, transparent: true }));
        cap.position.set(-w / 2 + 1.8, y - h / 2 - 0.85, 0.02); g.add(cap);
        s.cap = cap; s.capCanvas = cc;
      }
    });

    // Nowa kategoria: kamera płynnie podjeżdża do początku korytarza
    target = nearestEq(slots[0].angle + FOCUS_D, theta);
    if (animate && !reduced) theta = target + 0.7;
    if (!animate) theta = target + (reduced ? 0 : 1.1);
    lastNo = null;
    nowTitle.textContent = col.name;
    wake();
  }

  // --- ruch kamery ---
  var wrapA = function (a) { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };
  var nearestEq = function (v, ref) { return ref + wrapA(v - ref); };
  function focusedSlot(angle) {
    var best = 0, bd = 1e9;
    slots.forEach(function (s, i) { var d = Math.abs(wrapA(angle - s.angle) - FOCUS_D); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  function goSlot(si) { if (si == null) return; target = nearestEq(slots[si].angle + FOCUS_D, theta); wake(); }
  function goItem(dir) {
    var i = focusedSlot(target);
    for (var k = 0; k < slots.length; k++) { i = (i + dir + slots.length) % slots.length; if (slots[i].kind === 'item') break; }
    goSlot(i);
  }
  function updateCamera() {
    camera.position.set(CAM_R * Math.cos(theta), EYE, CAM_R * Math.sin(theta));
    var la = theta - LOOK_AHEAD, lr = 26.5;
    camera.lookAt(lr * Math.cos(la), EYE + 0.35, lr * Math.sin(la));
  }
  function updateHud() {
    var s = slots[focusedSlot(theta)];
    var no = s.kind === 'more' ? vis.length : s.no;
    if (!no) { var b = slots.indexOf(s); for (var k = 1; k < slots.length; k++) { var t = slots[(b + k) % slots.length]; if (t.no) { no = t.no; break; } } }
    if (no !== lastNo) { lastNo = no; cIdx.textContent = pad(no); }
  }

  // --- sterowanie ---
  var dragging = false, dragX = 0, moved = 0;
  function pick(e) {
    var r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    var hit = ray.intersectObjects(frames)[0];
    return hit ? hit.object.userData.si : -1;
  }
  function bindControls() {
    // Tylko poziomy gest gładzika przesuwa galerię — przewijanie strony w pionie zostaje.
    canvas.addEventListener('wheel', function (e) {
      if (modalOpen || listOpen || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      target -= e.deltaX * 0.0016; wake();
    }, { passive: false });
    canvas.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; dragX = e.clientX; moved = 0;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (dragging) {
        var dx = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(dx);
        if (moved > 4) canvas.classList.add('is-drag');
        target += dx * 0.0032; wake();
      }
      if (e.pointerType === 'mouse') hoverAt(e);
    });
    var end = function (e) {
      if (!dragging) return;
      dragging = false; canvas.classList.remove('is-drag');
      if (moved < 5 && e.type === 'pointerup') clickAt(e);
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('pointerleave', function () { setHover(-1); });

    stage.addEventListener('keydown', function (e) {
      if (modalOpen || listOpen || e.target !== stage) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); goItem(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); goItem(-1); }
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        var s = slots[focusedSlot(target)];
        if (s.kind === 'item') openModal(s.idx); else if (s.kind === 'more') openAll(); else goItem(1);
      }
    });
    section.querySelector('.nw-next').addEventListener('click', function () { goItem(1); });
    section.querySelector('.nw-prev').addEventListener('click', function () { goItem(-1); });
  }
  function openAll() { if (ALL_URL) window.location.href = allUrl(cat); else showAll(); }
  function hoverAt(e) {
    if (modalOpen || listOpen || dragging) return;
    var si = pick(e); setHover(si);
    if (si >= 0) {
      var r = stage.getBoundingClientRect();
      pill.style.left = (e.clientX - r.left) + 'px';
      pill.style.top = (e.clientY - r.top) + 'px';
      pill.firstChild.textContent = slots[si].kind === 'item' ? 'Zobacz bliżej ' : (slots[si].kind === 'more' ? 'Zobacz wszystkie ' : 'Dalej ');
    }
    wake();
  }
  function clickAt(e) {
    var si = pick(e);
    if (si < 0) return;
    if (slots[si].kind === 'section') { goSlot((si + 1) % slots.length); return; }
    if (slots[si].kind === 'more') { openAll(); return; }
    openModal(slots[si].idx);
  }

  // --- pętla: działa tylko, gdy galeria jest widoczna i coś się rusza ---
  function frame(now) {
    var dt = Math.min((now - lastT) / 1000, 0.05) || 1 / 60; lastT = now;
    theta += (target - theta) * (1 - Math.pow(0.0015, dt));
    updateCamera(); updateHud();
    var busy = Math.abs(target - theta) > 0.0004;
    slots.forEach(function (s, i) {
      var goal = i === hovered ? 0.35 : 0;
      s.lift += (goal - s.lift) * (1 - Math.pow(0.001, dt));
      if (Math.abs(goal - s.lift) > 0.002) busy = true;
      s.mesh.position.z = s.baseZ + s.lift;
      s.edge.position.z = s.baseZ - 0.01 + s.lift;
      s.mesh.scale.setScalar(1 + s.lift * 0.08);
      s.edge.scale.setScalar(1 + s.lift * 0.08);
    });
    renderer.render(scene, camera);
    if (busy && visible && !listOpen) rafId = requestAnimationFrame(frame);
    else running = false;
  }
  function wake() {
    if (!gl || running || !visible) return;
    running = true; lastT = performance.now();
    rafId = requestAnimationFrame(frame);
  }
  function resize() {
    if (!gl) return;
    var r = canvas.getBoundingClientRect();   // scena bez paska z nawigacją
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.fov = camera.aspect < 1 ? 64 : 52;      // na pionowym ekranie szerszy kadr
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    wake();
  }

  function redrawText() {
    slots.forEach(function (s) {
      if (s.kind !== 'item') drawCard(s.ctx, 540, 684, s);
      else drawCaption(s.capCanvas.getContext('2d'), 720, 240, s.item, s.no);
      (s.kind !== 'item' ? s.tex : s.cap.material.map).needsUpdate = true;
    });
  }

  function start3D() {
    try {
      buildScene();
    } catch (err) {
      if (window.console) console.warn('Aktualności: WebGL niedostępny, pokazuję listę.', err);
      gl = null; fallbackToList(); return;
    }
    bindControls();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
    else window.addEventListener('resize', resize);
    resize();
    Promise.all([
      document.fonts.load('700 20px Montserrat'),
      document.fonts.load('500 20px Montserrat')
    ]).catch(function () {}).then(function () {
      redrawText();
      resize();
      setTimeout(function () { loader.classList.add('is-off'); }, 300);
    });
  }

  /* ===================== START ===================== */
  var requested = false;
  function load3D() {
    if (requested) return;
    requested = true;
    if (window.THREE) { start3D(); return; }
    var sc = document.createElement('script');
    sc.src = THREE_URL;
    sc.async = true;
    sc.onload = start3D;
    sc.onerror = function () {
      if (window.console) console.warn('Aktualności: nie udało się wczytać Three.js, pokazuję listę.');
      fallbackToList();
    };
    document.head.appendChild(sc);
  }

  renderMobile(cat);
  updateMore();
  // Po przejściu na szeroki ekran galeria 3D wczytuje się dopiero teraz.
  if (MQ.addEventListener) MQ.addEventListener('change', function (e) {
    if (e.matches) { mCol = null; renderMobile(cat); updateMore(); }
    else load3D();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting && !isMobile()) load3D();
    }, { rootMargin: '600px 0px' }).observe(section);
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) wake();
    }, { threshold: 0.05 }).observe(stage);
  } else {
    visible = true;
    if (!isMobile()) load3D();
  }
  markChip(cat);
})();
