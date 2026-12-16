// Lists that all users share and fill (backend: SharedListController). resource: path segment of /api/{resource}.
export const SHARED_LISTS = [
    { resource: 'first-names', label: 'Vornamen' },
    { resource: 'last-names', label: 'Nachnamen' },
    { resource: 'talking-styles', label: 'Sprechstile' },
    { resource: 'accents', label: 'Betonung' },
    { resource: 'personalities', label: 'Persönlichkeit' },
    { resource: 'backgrounds', label: 'Hintergrund' },
    { resource: 'ideals', label: 'Ideale' },
    { resource: 'likes', label: 'Vorlieben' },
    { resource: 'dislikes', label: 'Abneigungen' },
    { resource: 'flaws', label: 'Schwächen' },
    { resource: 'other-descriptions', label: 'Weitere Beschreibung' },
    { resource: 'hair-colors', label: 'Haarfarben' },
    { resource: 'hair-styles', label: 'Frisuren' },
    { resource: 'beard-styles', label: 'Bärte' },
    { resource: 'clothing-qualities', label: 'Kleidungsqualität' },
    { resource: 'jackets', label: 'Oberteile' },
    { resource: 'trousers', label: 'Hosen' },
    { resource: 'jewellery', label: 'Schmuck' },
    { resource: 'armor', label: 'Rüstung' },
    { resource: 'pictures', label: 'Bilder' },
    { resource: 'races', label: 'Völker' },
    { resource: 'genders', label: 'Geschlechter' },
    { resource: 'npc-classes', label: 'Klassen' },
    { resource: 'levels', label: 'Stufen' },
];

const ID_FIELDS = new Set(['id']);

/** Text of an entry: the lists have different field names (description, name ...), so all values except the id. */
export const entryText = (entry) => Object.entries(entry)
    .filter(([key, value]) => !ID_FIELDS.has(key) && value != null && typeof value !== 'object')
    .map(([, value]) => String(value))
    .join(' · ');

/** Case-insensitive search in the text of the entries. */
export const filterEntries = (entries, query) => {
    const needle = query.trim().toLowerCase();
    if (!needle) return entries;
    return entries.filter((entry) => entryText(entry).toLowerCase().includes(needle));
};

/** Creator filter of the admin page: every creator, or the entries from before V63 without creator. */
export const ALL_CREATORS = '';
export const UNKNOWN_CREATOR = 'unknown';
const byName = (a, b) => a.label.localeCompare(b.label, 'de', { sensitivity: 'base' });

/** Options of the creator filter: the creators of the entries (by name), then "unknown" when such entries exist. */
export function creatorOptions(adminEntries) {
    const creators = new Map();
    adminEntries.filter((item) => item.createdBy != null)
        .forEach((item) => creators.set(String(item.createdBy), item.createdByName ?? `Benutzer ${item.createdBy}`));
    const options = [...creators].map(([value, label]) => ({ value, label })).sort(byName);
    if (adminEntries.some((item) => item.createdBy == null)) options.push({ value: UNKNOWN_CREATOR, label: 'Unbekannt (ältere Einträge)' });
    return options;
}

/** Admin entries ({ entry, createdBy, hidden }) by text, creator and "only hidden". */
export function filterAdminEntries(adminEntries, { query = '', creator = ALL_CREATORS, onlyHidden = false }) {
    const needle = query.trim().toLowerCase();
    return adminEntries.filter((item) => {
        if (onlyHidden && !item.hidden) return false;
        if (creator === UNKNOWN_CREATOR && item.createdBy != null) return false;
        if (creator !== ALL_CREATORS && creator !== UNKNOWN_CREATOR && String(item.createdBy) !== creator) return false;
        return !needle || entryText(item.entry).toLowerCase().includes(needle);
    });
}

/** Order of the admin entries: as the backend sends them, by text, or by creator (then by text). */
export const ENTRY_ORDER = Object.freeze({ LIST: 'list', TEXT: 'text', CREATOR: 'creator' });

const compareText = (left, right) => left.localeCompare(right, 'de', { sensitivity: 'base', numeric: true });
const creatorName = (item) => item.createdByName ?? '';

/** Sorted copy of the admin entries; entries without creator come last when sorted by creator. */
export function sortAdminEntries(adminEntries, order) {
    if (order === ENTRY_ORDER.TEXT) {
        return adminEntries.toSorted((left, right) => compareText(entryText(left.entry), entryText(right.entry)));
    }
    if (order === ENTRY_ORDER.CREATOR) {
        return adminEntries.toSorted((left, right) => (left.createdBy == null) - (right.createdBy == null)
            || compareText(creatorName(left), creatorName(right))
            || compareText(entryText(left.entry), entryText(right.entry)));
    }
    return adminEntries;
}

/** Users sorted by name (user table, statistics). */
export const sortedByUsername = (users) => users.toSorted((left, right) => compareText(left.username ?? '', right.username ?? ''));
