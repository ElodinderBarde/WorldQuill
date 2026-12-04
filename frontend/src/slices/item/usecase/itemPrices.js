// Prices of the items in a loaded list. Pure functions.

/**
 * Copy of the list with the prices of one saved item. Only the price fields change: the answer of the price
 * endpoint does not know the mark "hidden" of the board.
 */
export const withSavedPrice = (entries, saved) => entries.map((entry) => (entry?.id === saved.id ? {
    ...entry,
    priceCopper: saved.priceCopper,
    catalogPriceCopper: saved.catalogPriceCopper,
    ownPrice: saved.ownPrice,
} : entry));
