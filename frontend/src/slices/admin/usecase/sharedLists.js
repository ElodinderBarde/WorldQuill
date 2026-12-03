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
