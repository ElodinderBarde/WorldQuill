// Picks random items for a shop preset. Pure; the random source is a parameter for tests.

function matchesSetting(item, setting) {
    // Keeps the existing behaviour: presets define "item_type", but the check reads "typ",
    // so the item type is not filtered. Fixing this changes which items a preset adds.
    const typeMatches = setting.typ ? item.item_type?.toLowerCase() === setting.item_type.toLowerCase() : true;
    const rarityMatches = setting.rarity ? item.rarity?.toLowerCase() === setting.rarity.toLowerCase() : true;
    return typeMatches && rarityMatches;
}

/** @returns {Object<string, number>} quantity per item id */
export function pickPresetItems(allItems, preset, random = Math.random) {
    const quantities = {};

    preset.items.forEach((setting) => {
        const candidates = allItems.filter((item) => matchesSetting(item, setting));
        if (candidates.length === 0) return;

        for (let count = 0; count < setting.quantity; ++count) {
            const itemId = candidates[Math.floor(random() * candidates.length)].id;
            quantities[itemId] = (quantities[itemId] ?? 0) + 1;
        }
    });

    return quantities;
}

/** Request body of POST /api/shopItems/addItems. Entries with quantity 0 are skipped. */
export function toAddShopItemsRequest(shopId, quantities) {
    return Object.entries(quantities)
        .filter(([, quantity]) => quantity > 0)
        .map(([itemId, quantity]) => ({ shopId, itemId: parseInt(itemId, 10), quantity }));
}
