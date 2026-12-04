// Catalog entries (monsters, items) that the current user hides for himself. The backend marks them with "hidden".

/** The entries without the hidden ones, unless the user wants to see them. Pure. */
export const withoutHidden = (entries, showHidden) => (showHidden ? entries : entries.filter((entry) => !entry?.hidden));

/** Copy of the list with the new mark of one entry. Pure. */
export const markHidden = (entries, id, hidden) =>
    entries.map((entry) => (entry?.id === id ? { ...entry, hidden } : entry));
