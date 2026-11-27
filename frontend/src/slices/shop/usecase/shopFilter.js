export const EMPTY_SHOP_FILTERS = { cityId: '', typeId: '' };

/** Shops of the selected city (location id) and type. Empty filter values match all shops. */
export function filterShops(shops, { cityId, typeId }) {
    return shops.filter((shop) => {
        const matchesCity = !cityId || String(shop.locationId) === String(cityId);
        const matchesType = !typeId || String(shop.shopTypeId) === String(typeId);
        return matchesCity && matchesType;
    });
}
