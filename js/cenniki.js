/* Podstrona „Cenniki” (cenniki.html). Kafelki rysuje js/brands.js (data-mode="cenniki"),
   stuknięcie w kafelek na telefonie obsługuje js/mobile.js.
   Tu: marki bez cennika (cennik: '#' w js/brands.js) — krótka informacja zamiast martwego linku. */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.tile__btn');
    if (!btn || btn.getAttribute('href') !== '#') return;
    e.preventDefault();
    var label = btn.firstElementChild;
    label.textContent = 'W przygotowaniu';
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { label.textContent = 'Cennik'; }, 2000);
  });
})();
