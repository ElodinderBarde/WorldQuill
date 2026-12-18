// Catalog of the building flags and special symbols of the map markers: key (stored in the marker and in the
// buildingFlag of a Map Maker stamp), name and image file. Only data, no images: the Map Maker and the node tests
// read it too. world/adapter/mapMarkerView.js adds the image paths. A new flag needs only a new line here; the keys
// of the shop types are the keys of their names (ShopTypeMatch.key) and must stay the same.

/** Buildings: key (stored in the marker), name, file in public/Flags/Shops. A new image needs only a new line. */
export const SHOP_BUILDINGS = [
    { key: 'badehaus', label: 'Badehaus', file: 'badehaus.webp' },
    { key: 'baeckerei', label: 'Bäckerei', file: 'baeckerei.webp' },
    { key: 'bank', label: 'Bank', file: 'bank.webp' },
    { key: 'barbier', label: 'Barbier', file: 'barbier.webp' },
    { key: 'bauernhaus', label: 'Bauernhaus', file: 'bauernhaus.webp' },
    { key: 'bogner', label: 'Bogner', file: 'bogner.webp' },
    { key: 'botenhaus', label: 'Botenhaus', file: 'botenhaus.webp' },
    { key: 'buecherei', label: 'Bücherei', file: 'buecherei.webp' },
    { key: 'buerstenbinder', label: 'Bürstenbinder', file: 'buerstenbinder.webp' },
    { key: 'einkauf_diverses', label: 'Einkauf (Diverses)', file: 'einkauf_diverses.webp' },
    { key: 'filzerei', label: 'Filzerei', file: 'filzerei.webp' },
    { key: 'freudenhaus', label: 'Freudenhaus', file: 'freudenhaus.webp' },
    { key: 'friedhof', label: 'Friedhof', file: 'friedhof.webp' },
    { key: 'gerber', label: 'Gerber', file: 'gerber.webp' },
    { key: 'haustierbedarf', label: 'Haustierbedarf', file: 'haustierbedarf.webp' },
    { key: 'juwelier', label: 'Juwelier', file: 'juwelier.webp' },
    { key: 'kaserne', label: 'Kaserne', file: 'kaserne.webp' },
    { key: 'kirche', label: 'Kirche', file: 'kirche.webp' },
    { key: 'knoepferei', label: 'Knöpferei', file: 'knoepferei.webp' },
    { key: 'kraeuterhaus', label: 'Kräuterhaus', file: 'kraeuterhaus.webp' },
    { key: 'krankenhaus', label: 'Krankenhaus', file: 'krankenhaus.webp' },
    { key: 'kutscher', label: 'Kutscher', file: 'kutscher.webp' },
    { key: 'lagerhaus', label: 'Lagerhaus', file: 'lagerhaus.webp' },
    { key: 'lederer', label: 'Lederer', file: 'lederer.webp' },
    { key: 'magische_gegenstaende', label: 'Magische Gegenstände', file: 'magische_gegenstaende.webp' },
    { key: 'marktstand', label: 'Marktstand', file: 'marktstand.webp' },
    { key: 'massagehaus', label: 'Massagehaus', file: 'massagehaus.webp' },
    { key: 'metzgerei', label: 'Metzgerei', file: 'metzgerei.webp' },
    { key: 'musikgeschaeft', label: 'Musikgeschäft', file: 'musikgeschaeft.webp' },
    { key: 'pfandleihe', label: 'Pfandleihe', file: 'pfandleihe.webp' },
    { key: 'rathaus', label: 'Rathaus', file: 'rathaus.webp' },
    { key: 'restaurant', label: 'Restaurant', file: 'restaurant.webp' },
    { key: 'ruestungen', label: 'Rüstungen', file: 'ruestungen.webp' },
    { key: 'schatzladen', label: 'Schatzladen', file: 'schatzladen.webp' },
    { key: 'schiffahrt', label: 'Schiffahrt', file: 'schiffahrt.webp' },
    { key: 'schmied', label: 'Schmied', file: 'schmied.webp' },
    { key: 'schneider', label: 'Schneider', file: 'schneider.webp' },
    { key: 'schule', label: 'Schule', file: 'schule.webp' },
    { key: 'schuster', label: 'Schuster', file: 'schuster.webp' },
    { key: 'seifensieder', label: 'Seifensieder', file: 'seifensieder.webp' },
    { key: 'spielhaus', label: 'Spielhaus', file: 'spielhaus.webp' },
    { key: 'stallung', label: 'Stallung', file: 'stallung.webp' },
    { key: 'taetowierer', label: 'Tätowierer', file: 'taetowierer.webp' },
    { key: 'taverne', label: 'Taverne', file: 'taverne.webp' },
    { key: 'theater', label: 'Theater', file: 'theater.webp' },
    { key: 'tierhandel', label: 'Tierhandel', file: 'tierhandel.webp' },
    { key: 'tinteei', label: 'Tinteei', file: 'tinteei.webp' },
    { key: 'tischler', label: 'Tischler', file: 'tischler.webp' },
    { key: 'toepferei', label: 'Töpferei', file: 'toepferei.webp' },
    { key: 'trankbrauer', label: 'Trankbrauer', file: 'trankbrauer.webp' },
    { key: 'truhe', label: 'Truhe', file: 'truhe.webp' },
    { key: 'waffenschmied', label: 'Waffenschmied', file: 'waffenschmied.webp' },
    { key: 'werft', label: 'Werft', file: 'werft.webp' },
    { key: 'wilderei', label: 'Wilderei', file: 'wilderei.webp' },
    { key: 'wohnhaus', label: 'Wohnhaus', file: 'wohnhaus.webp' },
    // Older keys with the image of their successor; markers and stamps store them.
    { key: 'kraeuter', label: 'Kräuter', file: 'kraeuterhaus.webp' },
    { key: 'schmiede', label: 'Schmiede', file: 'schmied.webp' },
];

/** Buildings in public/Flags/Map: SVG in the style of the round tokens, settlements as WebP tokens. */
export const MAP_BUILDINGS = [
    { key: 'hafen', label: 'Hafen / Schifffahrt', file: 'hafen.svg' },
    { key: 'clanhaus', label: 'Clanhaus', file: 'clanhaus.svg' },
    { key: 'arena', label: 'Spektakel / Arena', file: 'arena.svg' },
    // Settlements: for the world map (a double click opens the map of the linked place).
    { key: 'stadt', label: 'Stadt', file: 'stadt.webp' },
    { key: 'dorf', label: 'Dorf', file: 'dorf.webp' },
    // Small settlement and special places (site types of the backend): SVG tokens in the same style.
    { key: 'weiler', label: 'Weiler', file: 'weiler.svg' },
    { key: 'einsiedelei', label: 'Einsiedelei', file: 'einsiedelei.svg' },
    { key: 'mine', label: 'Mine', file: 'mine.svg' },
    { key: 'wegkreuzung', label: 'Wegkreuzung', file: 'wegkreuzung.svg' },
    { key: 'burg', label: 'Burg / Festung', file: 'burg.svg' },
    { key: 'ruine', label: 'Ruine', file: 'ruine.webp' },
    // Battlemap: a place of its own (kind BATTLEMAP), linked from the place or world map.
    { key: 'battlemap', label: 'Battlemap', file: 'battlemap.webp' },
];

/** Image of a shop type without own image and without like. */
export const GENERIC_SHOP_FILE = 'laden.svg';

/**
 * Flags of the shop types (ShopTypeMatch.key, Map Maker stamps hd-shop-*) without an own image: like = key of a
 * building above whose image fits; without like the generic shop sign. An own image later replaces the line.
 */
export const SHOP_TYPE_BUILDINGS = [
    { key: 'apotheke', label: 'Apotheke', like: 'kraeuterhaus' },
    { key: 'bibliothek', label: 'Bibliothek', like: 'buecherei' },
    { key: 'brauerei', label: 'Brauerei', like: 'taverne' },
    { key: 'chauffeure', label: 'Chauffeure', like: 'kutscher' },
    { key: 'gemischwarenladen', label: 'Gemischwarenladen', like: 'einkauf_diverses' },
    { key: 'infrastruktur', label: 'Infrastruktur' },
    { key: 'instrumente', label: 'Instrumente', like: 'musikgeschaeft' },
    { key: 'lazarett', label: 'Lazarett', like: 'krankenhaus' },
    { key: 'lebensmittel', label: 'Lebensmittel', like: 'marktstand' },
    { key: 'lehrtrakt', label: 'Lehrtrakt', like: 'schule' },
    { key: 'mensa', label: 'Mensa', like: 'restaurant' },
    { key: 'parfuemerie', label: 'Parfümerie', like: 'seifensieder' },
    { key: 'ruestungshaendler', label: 'Rüstungshändler', like: 'ruestungen' },
    { key: 'ruestungsschmied', label: 'Rüstungsschmied', like: 'ruestungen' },
    { key: 'schulhaus', label: 'Schulhaus', like: 'schule' },
    { key: 'schwarzmarkt', label: 'Schwarzmarkt', like: 'pfandleihe' },
    { key: 'spielhalle', label: 'Spielhalle', like: 'spielhaus' },
    { key: 'stofferei', label: 'Stofferei', like: 'schneider' },
    { key: 'universitaetstrakt', label: 'Universitätstrakt', like: 'schule' },
    { key: 'weinladen', label: 'Weinladen', like: 'taverne' },
    { key: 'zimmermann', label: 'Zimmermann', like: 'tischler' },
];

/** Special symbols: things only the game master knows (hidden items, quests, hidden places, dangers). */
export const SPECIAL_SYMBOLS = [
    { key: 'versteckter_gegenstand', label: 'Versteckter Gegenstand', file: 'versteckter_gegenstand.svg' },
    { key: 'quest', label: 'Quest', file: 'quest.svg' },
    { key: 'versteckter_ort', label: 'Versteckter Ort', file: 'versteckter_ort.svg' },
    { key: 'gefahr', label: 'Gefahr / Falle', file: 'gefahr.svg' },
    { key: 'attentaeter', label: 'Attentäter', file: 'attentaeter.svg' },
    { key: 'schatz', label: 'Schatz', file: 'schatz.svg' },
    { key: 'portal', label: 'Portal', file: 'portal.svg' },
    { key: 'person_in_not', label: 'Person in Not', file: 'person_in_not.svg' },
    { key: 'galgen', label: 'Galgen', file: 'galgen.svg' },
    { key: 'fluch', label: 'Fluch', file: 'fluch.svg' },
];
