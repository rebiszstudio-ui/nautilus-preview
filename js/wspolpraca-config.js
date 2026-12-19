// Konfiguracja Hero Bannera na podstronie „Współpraca” (wspolpraca.html).
// Ten sam format co js/hero-config.js — bryła obraca się między trzema zdjęciami.
// Lżejsze kopie zdjęć leżą w assets/hero/optimized/.

var NAUTILUS_COOP_PHOTOS = [
  { file: 'wspolpraca-architekt.jpg', webp: 'wspolpraca-architekt.webp', brand: 'Architekt', model: '', alt: 'Architektka pochylona nad rozłożonymi planami na biurku w pracowni' },
  { file: 'wspolpraca-muzyk.jpg', webp: 'wspolpraca-muzyk.webp', brand: 'Muzyk', model: '', alt: 'Muzyk grający na gitarze elektrycznej w pokoju odsłuchowym z kolumnami' },
  { file: 'wspolpraca-projektant.jpg', webp: 'wspolpraca-projektant.webp', brand: 'Projektant', model: '', alt: 'Projektantka wnętrz z uśmiechem słuchająca kolumn w salonie audio' },
];

// Bryła ma 6 ścian (jak na stronie głównej), więc trzy zdjęcia powtarzają się dwa razy.
// Licznik i karuzela na telefonie pokazują 3 zdjęcia.
window.NAUTILUS_HERO_GALLERY = NAUTILUS_COOP_PHOTOS.concat(NAUTILUS_COOP_PHOTOS);
window.NAUTILUS_HERO_UNIQUE = NAUTILUS_COOP_PHOTOS.length;

window.NAUTILUS_HERO_SETTINGS = {
  audio: 'assets/audio/music.mp3',
  volume: 50,
  light: 50,
};
