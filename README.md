# Nautilus Dystrybucja — strona główna

Statyczna strona: HTML, CSS i JavaScript, bez frameworków i bez budowania.
Wystarczy otworzyć `index.html` w przeglądarce.

## Sekcje (kolejność na stronie)

| Sekcja | Style | Skrypt |
|---|---|---|
| Nagłówek (pasek z datą, godziną, pogodą + menu) | `css/header.css` | `js/header.js` |
| Hero — galeria 3D, pasek Scena / Dźwięk / Światło | `css/hero.css` | `js/hero-config.js`, `js/hero.js` |
| Marki | `css/brands.css` | `js/brands.js` |
| Premiery, testy, nagrody i wydarzenia — galeria 3D z kategoriami (Three.js) | `css/news.css` | `js/news.js` |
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
- Premiery, testy, nagrody i wydarzenia: tablice `NEWS` i `SECTIONS` w `js/news.js`.
  Kategorie: Wszystkie, Nowości, Testy / Recenzje, Nagrody, Wydarzenia, Informacje.
  Widać zawsze 4 najnowsze wpisy (`SHOW`) — ze wszystkich kategorii albo z wybranej.
  Po wybraniu kategorii pojawia się „Zobacz wszystkie”. Adres pełnego spisu ustawia się
  w stałej `ALL_URL` (np. `/aktualnosci`, kategoria dochodzi jako `?kategoria=testy`).
  Puste `ALL_URL` = pełny spis na tej stronie (desktop: widok „Lista”, telefon: cała kategoria w karuzeli).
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

## Wersja mobilna (≤ 767 px)

Na telefonie strona nie uruchamia animacji 3D — dostaje lżejsze odpowiedniki:
- Hero: karuzela zdjęć przewijana palcem, paski postępu (autoodtwarzanie), przycisk muzyki
- Marki: 2 kolumny; stuknięcie w kafelek odsłania Cennik / WWW
- Premiery, testy, nagrody i wydarzenia: karuzela 4 najnowszych wpisów, kategorie w siatce 3 × 2 (Three.js się nie wczytuje)
- Realizacje: przewijany pasek kart ze wskaźnikiem położenia

Style: `css/mobile.css` (wczytywany jako ostatni). Logika: `js/mobile.js`,
pasek aktualności w `js/news.js`. Zdjęcia karuzeli bierze z `js/hero-config.js`.

## Przyciski

Wszystkie przyciski mają jeden system kolorów w `css/buttons.css` (wczytywany jako ostatni):
złote wypełnienie = przycisk wybrany, główny w parze albo po najechaniu / stuknięciu;
złoty obrys = pozostałe przyciski w spoczynku. Kolory w zmiennych `--btn-*` na początku pliku.

## Publikacja (Vercel)

Plik `vercel.json` przenosi te same nagłówki co `netlify.toml`. Strona nie
wymaga budowania: w Vercel ustaw Framework Preset „Other”, pole Build Command
zostaw puste, Output Directory: `.` (albo puste).

## Zewnętrzne zasoby

- Montserrat (jedyny krój strony) jest lokalnie w `assets/fonts` — bez Google Fonts
- Pogoda w nagłówku: Open-Meteo (bez klucza API)
- Galeria aktualności: Three.js r128 z cdnjs.cloudflare.com (wczytywany przy przewinięciu do sekcji)

## Do uzupełnienia przed publikacją

- Prawa do utworu w hero i do zdjęć
- Prawdziwe dane dealerów, telefon, adresy profili społecznościowych
- Docelowe adresy linków oznaczonych `#`
- Aktualności: wpisy w `js/news.js` (tablica `NEWS`) są przykładowe — podmień tytuły,
  opisy, zdjęcia i adresy na prawdziwe, potem usuń notkę `.nw__note` pod galerią w `index.html`
- Sekcja dealerów: tekst ekranu powitalnego („Skontaktuj się z nami…”) w `index.html`

## Marki
- Lista marek: tablica `BRANDS` w `js/brands.js` (54 marki, sortowanie alfabetyczne automatyczne).
- Na starcie widać 3 rzędy kafelków (na telefonie 5), przycisk „Pokaż wszystkie marki” rozwija resztę;
  wyszukiwarka zawsze przeszukuje wszystkie marki.
- Logo nowych marek (`assets/logos/*.png`) wycięto ze zrzutów listy marek i zamieniono na białe
  na przezroczystym tle — docelowo warto podmienić je na pliki od producentów (SVG/PNG).

## System odstępów i przycisków
Zmienne w `css/base.css` (`:root`):
- `--sec-y` 96 px / `--sec-y-t` 72 px / `--sec-y-m` 56 px — pionowe marginesy sekcji (desktop / tablet / telefon)
- `--btn-h` 48 px — wszystkie przyciski tekstowe i pola formularzy; `--btn-h-sm` 36 px — przyciski w kafelkach marek
- `--btn-icon` 44 px / `--btn-icon-sm` 40 px — okrągłe przyciski ze strzałkami
- `--btn-r` 4 px — zaokrąglenie; `--btn-fs` i `--btn-fs-m` 14 px — tekst w przyciskach (desktop i telefon)
Rozmiary przycisków ustawia jedno miejsce: koniec `css/buttons.css`.
Wszystkie wartości w px są całkowite i parzyste (poza liniami 1 px i progami `@media`).

## Podstrona „Współpraca” (wspolpraca.html)
- Prowadzą do niej: przycisk „Współpraca” w menu (desktop i telefon) oraz link w stopce.
- Hero: ta sama bryła 3D co na stronie głównej, ze zdjęciami Architekt / Muzyk / Projektant —
  konfiguracja w `js/wspolpraca-config.js` (zdjęcia w `assets/hero/optimized/`).
  Bryła ma 6 ścian, więc 3 zdjęcia powtarzają się; licznik i karuzela na telefonie pokazują 3.
- Treść: 3 bloki tekst + zdjęcie (`css/coop.css`, zdjęcia w `assets/wspolpraca/`),
  przyciski „Skontaktuj się z nami” otwierają e-mail na dystrybucja@nautilus.net.pl.
- Zdjęcia są przechylone i prostują się po najechaniu; suwak z lupkami −/+ (js/coop.js,
  MIN_ZOOM / MAX_ZOOM / START) — zdjęcie startuje na 115%, zakres 100–130%; kadr jest zawsze wypełniony.
  Lupki −/+ po bokach suwaka są przyciskami: zmieniają powiększenie o 5 punktów procentowych.

## Cenniki (cenniki.html) i cennik Siltech (cennik-siltech.html)
- Droga klienta: „Cenniki” w menu lub stopce (na każdej podstronie) albo „Zobacz cennik” na stronie głównej
  → `cenniki.html` (hero ze strony głównej + kafelki marek) → „Cennik” na kafelku Siltech → `cennik-siltech.html`.
  Kafelki Siltech i Master Crown w sekcji marek na stronie głównej też prowadzą do cennika.
- Nowy cennik marki: przygotuj podstronę i wpisz jej adres w polu `cennik` tej marki w `js/brands.js`.
  Dopóki jest tam `'#'`, na `cenniki.html` przycisk pokazuje „W przygotowaniu”.
- `cenniki.html` używa `js/brands.js` w trybie `data-mode="cenniki"` (wszystkie marki, tylko przycisk „Cennik”).
  Różnice w wyglądzie: `css/cenniki.css`, obsługa marek bez cennika: `js/cenniki.js`.
- `cennik-siltech.html`: style `css/cennik.css`, wyszukiwarka modeli `js/cennik.js`, pliki `assets/cennik-siltech/`.
  Adres z `#seria` (np. `#master-crown`) przewija do tej serii. Zdjęcia kafelków serii są poglądowe.
