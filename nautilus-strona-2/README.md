# Nautilus Dystrybucja — strona główna

Statyczna strona: HTML, CSS i JavaScript, bez frameworków i bez budowania.
Wystarczy otworzyć `index.html` w przeglądarce.

## Sekcje (kolejność na stronie)

| Sekcja | Style | Skrypt |
|---|---|---|
| Nagłówek (pasek z datą, godziną, pogodą + menu) | `css/header.css` | `js/header.js` |
| Hero — galeria 3D, pasek Scena / Dźwięk / Światło | `css/hero.css` | `js/hero-config.js`, `js/hero.js` |
| Marki | `css/brands.css` | `js/brands.js` |
| Aktualności — galeria 3D z działami (Three.js) | `css/news.css` | `js/news.js` |
| Polecamy — slajdy z pokrętłem | `css/featured.css` | `js/featured.js` |
| Znajdź dealera — mapa | `css/dealers.css` | `js/dealers-data.js`, `js/dealers.js` |
| Realizacje | `css/projects.css` | — |
| Cennik — slajdy z suwakiem | `css/pricing.css` | `js/pricing.js` |
| Odsłuchy i pokazy | `css/events.css` | — |
| Newsletter | `css/newsletter.css` | `js/newsletter.js` |
| Stopka — ciemna, z falą equalizera (`assets/footer/footer-wave.jpg`) | `css/footer.css`, `css/footer-equalizer.css` | — |
| Animacje przy przewijaniu | `css/reveal.css` | `js/reveal.js` |

Wspólne zmienne (kolory, fonty, siatka 1440 / 48 px): `css/base.css`.

## Gdzie zmieniać treści

- Zdjęcia i muzyka w hero: `js/hero-config.js`
- Marki w sekcji marek: tablica `BRANDS` w `js/brands.js`
- Aktualności (wpisy i działy): tablice `NEWS` i `SECTIONS` w `js/news.js`
- Dealerzy na mapie: `js/dealers-data.js`
- Newsletter: adres usługi mailingowej w atrybucie `data-endpoint` formularza w `index.html`

## Uruchomienie lokalne

Dwuklik w `index.html` albo lokalny serwer:

```
python3 -m http.server 8000
```

i adres http://localhost:8000

## Publikacja (Netlify)

Repozytorium jest połączone z Netlify (`netlify.toml`): bez budowania,
publikowany jest folder główny. Każda wysyłka zmian (`git push`) na gałąź
`main` automatycznie aktualizuje stronę.

## Publikacja (Vercel)

Plik `vercel.json` przenosi te same nagłówki co `netlify.toml`. Strona nie
wymaga budowania: w Vercel ustaw Framework Preset „Other”, pole Build Command
zostaw puste, Output Directory: `.` (albo puste).

## Zewnętrzne zasoby

- Google Fonts: Montserrat, Inter, DM Sans 300 (DM Sans 400–500 jest w `assets/fonts`)
- Pogoda w nagłówku: Open-Meteo (bez klucza API)
- Galeria aktualności: Three.js r128 z cdnjs.cloudflare.com (wczytywany przy przewinięciu do sekcji)

## Do uzupełnienia przed publikacją

- Prawa do utworu w hero i do zdjęć
- Prawdziwe dane dealerów, telefon, adresy profili społecznościowych
- Aktualizacja strony Nautilus
- Docelowe adresy linków oznaczonych `#`
- Aktualności: wpisy w `js/news.js` (tablica `NEWS`) są przykładowe — podmień tytuły,
  opisy, zdjęcia i adresy na prawdziwe, potem usuń notkę `.nw__note` pod galerią w `index.html`
- Sekcja dealerów: tekst ekranu powitalnego („Skontaktuj się z nami…”) w `index.html`
