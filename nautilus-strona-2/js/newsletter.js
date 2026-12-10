/* SEKCJA Newsletter — sprawdzenie adresu e-mail i wysyłka.
   Wysyłka trafia pod adres z atrybutu data-endpoint formularza (np. formularz
   Mailchimp / FreshMail / własny skrypt). Dopóki adres nie jest ustawiony,
   formularz NIE udaje zapisu — informuje, że zapisy ruszą wkrótce. */
(function () {
  'use strict';

  var form = document.querySelector('.nl__form');
  if (!form) return;
  var input = form.querySelector('.nl__input');
  var btn = form.querySelector('.nl__btn');
  var msg = form.querySelector('.nl__msg');
  var endpoint = (form.getAttribute('data-endpoint') || '').trim();

  var RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function say(text, kind) {
    msg.textContent = text;
    msg.className = 'nl__msg nl__msg--' + kind + (text ? ' is-on' : '');
  }

  input.addEventListener('input', function () {
    if (form.classList.contains('is-invalid') && RE.test(input.value.trim())) {
      form.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      say('', 'error');
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = input.value.trim();

    if (!RE.test(email)) {
      form.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
      say(email ? 'Sprawdź adres e-mail — wygląda na niepełny.' : 'Wpisz adres e-mail.', 'error');
      input.focus();
      return;
    }
    form.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');

    if (!endpoint) {
      say('Zapisy do newslettera ruszą wkrótce.', 'ok');
      if (window.console) console.info('Newsletter: brak adresu wysyłki (data-endpoint) — dane nie zostały wysłane.');
      return;
    }

    btn.disabled = true;
    var label = btn.textContent;
    btn.textContent = 'Zapisywanie…';
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'email=' + encodeURIComponent(email)
    })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        form.reset();
        say('Dziękujemy! Sprawdź skrzynkę, aby potwierdzić zapis.', 'ok');
      })
      .catch(function () {
        say('Nie udało się zapisać. Spróbuj ponownie za chwilę.', 'error');
      })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });
})();
