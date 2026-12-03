// Selection of the item picker: item id -> quantity. Pure functions.

export const DEFAULT_PICK_QUANTITY = 1;

/** Selects an item with the default quantity, or removes it from the selection. */
export function toggledSelection(quantities, itemId) {
    const updated = { ...quantities };
    if (updated[itemId] != null) delete updated[itemId];
    else updated[itemId] = DEFAULT_PICK_QUANTITY;
    return updated;
}

/** Chosen items with a quantity above 0: [{ itemId, quantity }]. */
export const chosenItems = (quantities) => Object.entries(quantities)
    .filter(([, quantity]) => quantity > 0)
    .map(([itemId, quantity]) => ({ itemId: Number.parseInt(itemId, 10), quantity }));
