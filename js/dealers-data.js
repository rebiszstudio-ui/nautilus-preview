// DANE: marki i autoryzowani dealerzy na mapie (sekcja „Znajdź dealera”).
//
// Kolejność marek to kolejność przycisków (po 5 na stronę, strzałka pokazuje kolejne).
//
//   name     nazwa marki
//   logo     plik logo (assets/logos/…); bez logo wyświetla się nazwa
//   w, h     naturalny rozmiar logo w px (te same wartości co w sekcji marek)
//   dealers  lista salonów; każdy wpis:
//              name     nazwa salonu (nagłówek karty)
//              city     miasto
//              address  ulica i numer
//              email    adres e-mail (klikalny)
//              phone    telefon (klikalny)
//              lat, lon   współrzędne GPS — punkt sam trafi na mapę
//              albo x, y  położenie w jednostkach mapy (674 × 504), gdy trzeba ustawić ręcznie
//
// UWAGA: punkty Dynaudio to PRZYKŁAD z projektu (położenia z PDF, treść karty
// z pliku „Section_dystrybutorzy po kliknięciu.svg”). Zastąp je prawdziwymi danymi.

window.NAUTILUS_DEALERS = {
  start: 'Dynaudio',
  brands: [
    { name: 'Accuphase',    logo: 'assets/logos/accuphase.svg',    w: 216, h: 76, dealers: [] },
    { name: 'Dynaudio',     logo: 'assets/logos/dynaudio.svg',     w: 204, h: 29, dealers: [
      { name: 'Nazwa Dystrybutora', city: 'Gdańsk', address: 'ul. Nazwa Ulicy 45/6', email: 'nazwa@nazwa.pl', phone: '000 000 000', x: 277, y: 66 },
      { name: 'Nazwa Dystrybutora', city: 'Warszawa', address: 'ul. Nazwa Ulicy 45/6', email: 'nazwa@nazwa.pl', phone: '000 000 000', x: 422, y: 180 },
      { name: 'Nazwa Dystrybutora', city: 'Poznań', address: 'ul. Nazwa Ulicy 45/6', email: 'nazwa@nazwa.pl', phone: '000 000 000', x: 187, y: 191 },
      { name: 'Nazwa Dystrybutora', city: 'Łódź', address: 'ul. Nazwa Ulicy 45/6', email: 'nazwa@nazwa.pl', phone: '000 000 000', x: 315, y: 243 },
      { name: 'Nazwa Dystrybutora', city: 'Lublin', address: 'ul. Nazwa Ulicy 45/6', email: 'nazwa@nazwa.pl', phone: '000 000 000', x: 496, y: 278 },
      { name: 'Nazwa Dystrybutora', city: 'Wrocław', address: 'ul. Nazwa Ulicy 45/6', email: 'nazwa@nazwa.pl', phone: '000 000 000', x: 192, y: 318 },
      { name: 'Nazwa Dystrybutora', city: 'Kraków', address: 'ul. Nazwa Ulicy 45/6', email: 'nazwa@nazwa.pl', phone: '000 000 000', x: 369, y: 396 }
    ] },
    { name: 'Estelon',      dealers: [] },
    { name: 'Transrotor',   logo: 'assets/logos/transrotor.svg',   w: 150, h: 85, dealers: [] },
    { name: 'Vinnie Rossi', logo: 'assets/logos/vinnie-rossi.svg', w: 150, h: 58, dealers: [] },
    { name: 'Acoustic Revive',     logo: 'assets/logos/acoustic-revive.png', w: 220, h: 20,  dealers: [] },
    { name: 'Avantgarde Acoustic', logo: 'assets/logos/avantgarde.png',      w: 139, h: 120, dealers: [] },
    { name: 'Ayon Audio',          logo: 'assets/logos/ayon.svg',            w: 166, h: 68,  dealers: [] },
    { name: 'Master Crown',        logo: 'assets/logos/master-crown.svg',    w: 196, h: 63,  dealers: [] }
  ]
};
