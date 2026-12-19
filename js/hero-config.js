// Konfiguracja Hero Bannera: zdjęcia galerii oraz ustawienia muzyki i światła.
//
// Zdjęcia wgrywaj do folderu assets/hero/images/.
// Kolejność wpisów to kolejność paneli: pierwszy wpis widać po otwarciu strony.
//
//   file      nazwa pliku w images/, razem z rozszerzeniem (.jpg, .png, .webp)
//   webp      lżejsza kopia w assets/hero/optimized/, to ją pobiera przeglądarka.
//             Przy podmianie zdjęcia usuń to pole albo przygotuj nową kopię.
//   brand     marka w podpisie przy pokrętle
//   model     model w podpisie przy pokrętle
//   alt       opis zdjęcia dla czytników ekranu i wyszukiwarek
//   position  (opcjonalnie) który fragment zostaje, gdy zdjęcie ma inne proporcje
//             niż panel 9:5, np. '20% 50%' przesuwa kadr w lewo

window.NAUTILUS_HERO_GALLERY = [
  { file: 'hero-01.png', webp: 'hero-01.webp', brand: 'Vinnie Rossi', model: 'Brama', alt: 'Wzmacniacz Vinnie Rossi Brama ze wskaźnikiem wychyłowym i pilotem, ustawiony na regale z płytami winylowymi' },
  { file: 'hero-02.png', webp: 'hero-02.webp', brand: 'Transrotor', model: '', alt: 'Chromowane ramię gramofonu w zbliżeniu, z niebieskimi refleksami na płycie, na czarnym tle' },
  { file: 'hero-03.png', webp: 'hero-03.webp', brand: 'Kondo', model: '', alt: 'Lampowy wzmacniacz Kondo na czarnym tle, obok kobieta w kimonie' },
  { file: 'hero-04.png', webp: 'hero-04.webp', brand: 'Siltech', model: 'Master Crown', alt: 'Złote wtyki kabla Master Crown w granatowej skórze obok złotej korony, na ciemnym marmurze' },
  { file: 'hero-05.png', webp: 'hero-05.webp', brand: 'Silent Angel', model: 'H1', alt: 'Czarne urządzenie Silent Angel H1 z dużym pokrętłem głośności, na ciemnej błyszczącej powierzchni' },
  { file: 'hero-06.png', webp: 'hero-06.webp', brand: 'XMOS', model: 'XU-316', alt: 'Układ scalony XMOS XU-316 na ciemnej płytce drukowanej' },
];

// audio   ścieżka do pliku muzyki, względem index.html
// volume  głośność startowa, 0–100
// light   natężenie światła na starcie: 0 minimum, 50 normal, 100 scene light
window.NAUTILUS_HERO_SETTINGS = {
  audio: 'assets/audio/music.mp3',
  volume: 50,
  light: 50,
};
