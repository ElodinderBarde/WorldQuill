// Symbols of the NPCs (field symbol of an NPC, flag of a map marker): key and name, without images
// (npc/ui/flag/symbols.js adds them). The backend knows the same keys (npc/entity/EnumSymbol.java).
// Until V69 the symbols were letters a ... z; a backup from before still holds them, so symbolKey reads both.
// A key must not be the key of a building flag or special symbol: the map marker stores both in one field.

export const NPC_SYMBOLS = Object.freeze([
    { key: 'koch', label: 'Koch', legacy: 'a' },
    { key: 'romanze', label: 'Romantische Verbindung', legacy: 'b' },
    { key: 'engel', label: 'Engel', legacy: 'c' },
    { key: 'kuss', label: 'Kuss', legacy: 'd' },
    { key: 'kerze', label: 'Kerze', legacy: 'e' },
    { key: 'anker', label: 'Anker', legacy: 'f' },
    { key: 'information', label: 'Information', legacy: 'g' },
    { key: 'geschenkgeber', label: 'Geschenkgeber', legacy: 'h' },
    { key: 'geist', label: 'Geist', legacy: 'i' },
    { key: 'katze', label: 'Katze', legacy: 'j' },
    { key: 'spion', label: 'Spion', legacy: 'k' },
    { key: 'erleuchtung', label: 'Erleuchtung', legacy: 'l' },
    { key: 'buch', label: 'Buch', legacy: 'm' },
    { key: 'spielkarte', label: 'Spielkarte', legacy: 'n' },
    { key: 'drache', label: 'Drache', legacy: 'o' },
    { key: 'preis', label: 'Preis', legacy: 'p' },
    { key: 'zirkus', label: 'Zirkus', legacy: 'q' },
    { key: 'schloss', label: 'Schloss', legacy: 'r' },
    { key: 'grab', label: 'Grab', legacy: 's' },
    { key: 'daemon', label: 'Dämon', legacy: 't' },
    { key: 'biss', label: 'Biss', legacy: 'u' },
    { key: 'feuer', label: 'Feuer', legacy: 'v' },
    { key: 'sonne', label: 'Sonne', legacy: 'w' },
    { key: 'stern', label: 'Stern', legacy: 'x' },
    { key: 'idee', label: 'Idee', legacy: 'y' },
    { key: 'fahne', label: 'Fahne', legacy: 'z' },
    { key: 'questgeber', label: 'Questgeber' },
    { key: 'quest_hinweis', label: 'Quest-Hinweis' },
    { key: 'wanderhaendler', label: 'Wanderhändler' },
    { key: 'alchemist', label: 'Alchemist' },
    { key: 'gluecksspieler', label: 'Glücksspieler' },
    { key: 'duell', label: 'Duell' },
    { key: 'schatzkarte', label: 'Schatzkarte' },
    { key: 'reise', label: 'Reise' },
    { key: 'wegweiser', label: 'Wegweiser' },
    { key: 'sternenbanner', label: 'Sternenbanner' },
    { key: 'wolfsbanner', label: 'Wolfsbanner' },
    { key: 'kleeblattbanner', label: 'Kleeblattbanner' },
]);

const KEY_OF_LEGACY = new Map(NPC_SYMBOLS.filter((symbol) => symbol.legacy).map((symbol) => [symbol.legacy, symbol.key]));
const LABELS = new Map(NPC_SYMBOLS.map((symbol) => [symbol.key, symbol.label]));

/** Key of a symbol; an old letter becomes its key, any other value stays. */
export const symbolKey = (value) => KEY_OF_LEGACY.get(value) ?? value;

/** Name of a symbol (also of an old letter); null for an unknown value. */
export const symbolLabel = (value) => LABELS.get(symbolKey(value)) ?? null;

/** Options of a select for the keys of the backend (GET /api/symbols), sorted by name. */
export const symbolOptions = (keys) => keys.map((key) => ({ value: key, label: symbolLabel(key) ?? key }))
    .toSorted((left, right) => left.label.localeCompare(right.label, 'de'));
