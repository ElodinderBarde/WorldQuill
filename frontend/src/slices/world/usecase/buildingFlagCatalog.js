// Catalog of the building flags and special symbols of the map markers: key (stored in the marker and in the
// buildingFlag of a Map Maker stamp), name and image file. Only data, no images: the Map Maker and the node tests
// read it too. world/adapter/mapMarkerView.js adds the image paths. A new flag needs only a new line here; the keys
// of the shop types are the keys of their names (ShopTypeMatch.key) and must stay the same.

/** Buildings: key (stored in the marker), name, file in public/Flags/Shops. A new image needs only a new line. */
export const SHOP_BUILDINGS = [
    { key: 'badehaus', label: 'Badehaus', file: 'badehaus.Token.webp' },
    { key: 'bank', label: 'Bank', file: 'bank.Token.webp' },
    { key: 'bogner', label: 'Bogner', file: 'bogner.Token.webp' },
    { key: 'buecherei', label: 'Bücherei', file: 'b_cherei.Token.webp' },
    { key: 'einkauf_diverses', label: 'Einkauf (Diverses)', file: 'einkauf_diverses.Token.webp' },
    { key: 'freudenhaus', label: 'Freudenhaus', file: 'freudenhaus.Token.webp' },
    { key: 'friedhof', label: 'Friedhof', file: 'friedhof.Token.webp' },
    { key: 'kaserne', label: 'Kaserne', file: 'kaserne.Token.webp' },
    { key: 'kirche', label: 'Kirche', file: 'kirche.Token.webp' },
    { key: 'kraeuter', label: 'Kräuter', file: 'kr_uter.Token.webp' },
    { key: 'krankenhaus', label: 'Krankenhaus', file: 'krankenhaus.Token.webp' },
    { key: 'lagerhaus', label: 'Lagerhaus', file: 'lagerhaus.Token.webp' },
    { key: 'magische_gegenstaende', label: 'Magische Gegenstände', file: 'magische_gegenst_nde.Token.webp' },
    { key: 'musikgeschaeft', label: 'Musikgeschäft', file: 'musikgesch_ft.Token.webp' },
    { key: 'rathaus', label: 'Rathaus', file: 'rathaus.Token.webp' },
    { key: 'ruestungen', label: 'Rüstungen', file: 'r_stungen.Token.webp' },
    { key: 'schmiede', label: 'Schmiede', file: 'schmiede.Token.webp' },
    { key: 'schneider', label: 'Schneider', file: 'schneider.Token.webp' },
    { key: 'spielhaus', label: 'Spielhaus', file: 'spielhaus.Token.webp' },
    { key: 'stallung', label: 'Stallung', file: 'stallung.Token.webp' },
    { key: 'taverne', label: 'Taverne', file: 'taverne.Token.webp' },
    { key: 'theater', label: 'Theater', file: 'theater.Token.webp' },
];

/** Buildings drawn as SVG (public/Flags/Map), in the style of the round tokens. */
export const SVG_BUILDINGS = [
    { key: 'hafen', label: 'Hafen / Schifffahrt', file: 'hafen.svg' },
    { key: 'restaurant', label: 'Restaurant', file: 'restaurant.svg' },
    { key: 'clanhaus', label: 'Clanhaus', file: 'clanhaus.svg' },
    { key: 'arena', label: 'Spektakel / Arena', file: 'arena.svg' },
    // Settlements: for the world map (a double click opens the map of the linked place).
    { key: 'stadt', label: 'Stadt', file: 'stadt.svg' },
    { key: 'dorf', label: 'Dorf', file: 'dorf.svg' },
    { key: 'burg', label: 'Burg / Festung', file: 'burg.svg' },
    { key: 'ruine', label: 'Ruine', file: 'ruine.svg' },
    // Battlemap: a place of its own (kind BATTLEMAP), linked from the place or world map.
    { key: 'battlemap', label: 'Battlemap', file: 'battlemap.svg' },
];

/** Image of a shop type without own image and without like. */
export const GENERIC_SHOP_FILE = 'laden.svg';

/**
 * Flags of the shop types (ShopTypeMatch.key, Map Maker stamps hd-shop-*) without an own image: like = key of a
 * building above whose image fits; without like the generic shop sign. An own image later replaces the line.
 */
export const SHOP_TYPE_BUILDINGS = [
    { key: 'apotheke', label: 'Apotheke', like: 'kraeuter' },
    { key: 'baeckerei', label: 'Bäckerei' },
    { key: 'barbier', label: 'Barbier', like: 'badehaus' },
    { key: 'bibliothek', label: 'Bibliothek', like: 'buecherei' },
    { key: 'botenhaus', label: 'Botenhaus' },
    { key: 'brauerei', label: 'Brauerei', like: 'taverne' },
    { key: 'buerstenbinder', label: 'Bürstenbinder' },
    { key: 'chauffeure', label: 'Chauffeure', like: 'stallung' },
    { key: 'filzerei', label: 'Filzerei', like: 'schneider' },
    { key: 'gemischwarenladen', label: 'Gemischwarenladen', like: 'einkauf_diverses' },
    { key: 'haustierbedarf', label: 'Haustierbedarf', like: 'stallung' },
    { key: 'infrastruktur', label: 'Infrastruktur' },
    { key: 'instrumente', label: 'Instrumente', like: 'musikgeschaeft' },
    { key: 'juwelier', label: 'Juwelier' },
    { key: 'knoepferei', label: 'Knöpferei', like: 'schneider' },
    { key: 'kraeuterhaus', label: 'Kräuterhaus', like: 'kraeuter' },
    { key: 'kutscher', label: 'Kutscher', like: 'stallung' },
    { key: 'lazarett', label: 'Lazarett', like: 'krankenhaus' },
    { key: 'lebensmittel', label: 'Lebensmittel', like: 'einkauf_diverses' },
    { key: 'lederer', label: 'Lederer' },
    { key: 'lehrtrakt', label: 'Lehrtrakt', like: 'buecherei' },
    { key: 'marktstand', label: 'Marktstand', like: 'einkauf_diverses' },
    { key: 'massagehaus', label: 'Massagehaus', like: 'badehaus' },
    { key: 'mensa', label: 'Mensa', like: 'restaurant' },
    { key: 'metzgerei', label: 'Metzgerei' },
    { key: 'parfuemerie', label: 'Parfümerie' },
    { key: 'pfandleihe', label: 'Pfandleihe', like: 'bank' },
    { key: 'ruestungshaendler', label: 'Rüstungshändler', like: 'ruestungen' },
    { key: 'ruestungsschmied', label: 'Rüstungsschmied', like: 'ruestungen' },
    { key: 'schatzladen', label: 'Schatzladen', like: 'magische_gegenstaende' },
    { key: 'schiffahrt', label: 'Schiffahrt', like: 'hafen' },
    { key: 'schmied', label: 'Schmied', like: 'schmiede' },
    { key: 'schule', label: 'Schule', like: 'buecherei' },
    { key: 'schulhaus', label: 'Schulhaus', like: 'buecherei' },
    { key: 'schuster', label: 'Schuster' },
    { key: 'schwarzmarkt', label: 'Schwarzmarkt' },
    { key: 'seifensieder', label: 'Seifensieder' },
    { key: 'spielhalle', label: 'Spielhalle', like: 'spielhaus' },
    { key: 'stofferei', label: 'Stofferei', like: 'schneider' },
    { key: 'taetowierer', label: 'Tätowierer' },
    { key: 'tierhandel', label: 'Tierhandel', like: 'stallung' },
    { key: 'tinteei', label: 'Tinteei' },
    { key: 'tischler', label: 'Tischler' },
    { key: 'toepferei', label: 'Töpferei' },
    { key: 'trankbrauer', label: 'Trankbrauer', like: 'magische_gegenstaende' },
    { key: 'truhe', label: 'Truhe' },
    { key: 'universitaetstrakt', label: 'Universitätstrakt', like: 'buecherei' },
    { key: 'waffenschmied', label: 'Waffenschmied', like: 'schmiede' },
    { key: 'weinladen', label: 'Weinladen', like: 'taverne' },
    { key: 'werft', label: 'Werft', like: 'hafen' },
    { key: 'wilderei', label: 'Wilderei', like: 'bogner' },
    { key: 'wohnhaus', label: 'Wohnhaus' },
    { key: 'zimmermann', label: 'Zimmermann' },
];

/** Special symbols: things only the game master knows (hidden items, quests, hidden places, dangers). */
export const SPECIAL_SYMBOLS = [
    { key: 'versteckter_gegenstand', label: 'Versteckter Gegenstand', file: 'versteckter_gegenstand.svg' },
    { key: 'quest', label: 'Quest', file: 'quest.svg' },
    { key: 'versteckter_ort', label: 'Versteckter Ort', file: 'versteckter_ort.svg' },
    { key: 'gefahr', label: 'Gefahr / Falle', file: 'gefahr.svg' },
];
