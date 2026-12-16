// Own names, rarities and notes of the user, and the origin of the items. Pure functions.

/** Origin of an item for the current user (ItemOrigin of the backend). */
export const ITEM_ORIGIN = Object.freeze({ OFFICIAL: 'OFFICIAL', BOOK: 'BOOK', OWN: 'OWN', OTHERS: 'OTHERS' });

/** Options of the filter "Herkunft". */
export const ITEM_ORIGINS = [
    { value: ITEM_ORIGIN.OFFICIAL, label: 'Grundregeln (SRD)' },
    { value: ITEM_ORIGIN.BOOK, label: 'Bücher und ältere Einträge' },
    { value: ITEM_ORIGIN.OWN, label: 'Eigene' },
    { value: ITEM_ORIGIN.OTHERS, label: 'Homebrew anderer Benutzer' },
];

/** Items of the origin; an empty origin keeps all. */
export const withOrigin = (items, origin) => (origin ? items.filter((item) => item?.origin === origin) : items);

/**
 * Copy of the list with the own values of one saved item. Only these fields change: the answer of the endpoint does
 * not know the mark "hidden" of the board.
 */
export const withSavedCustom = (entries, saved) => entries.map((entry) => (entry?.id === saved.id ? {
    ...entry,
    name: saved.name,
    catalogName: saved.catalogName,
    ownName: saved.ownName,
    rarity: saved.rarity,
    catalogRarity: saved.catalogRarity,
    ownRarity: saved.ownRarity,
    note: saved.note,
} : entry));
