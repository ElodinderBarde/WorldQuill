import { allowedLocationIds } from './placeFilter.js';

export const EMPTY_SHOP_FILTERS = { worldId: '', factionName: '', kind: '', placeId: '', typeId: '' };

/**
 * Shops at the places that the place filter allows (see placeFilter.js) and of the selected type.
 * Empty filter values match all shops. A shop without place is visible only while no place filter is set.
 */
export function filterShops(shops, filters, places = []) {
    const allowedIds = allowedLocationIds(places, filters);
    return shops.filter((shop) => {
        const matchesPlace = !allowedIds || (shop.locationId != null && allowedIds.has(String(shop.locationId)));
        const matchesType = !filters.typeId || String(shop.shopTypeId) === String(filters.typeId);
        return matchesPlace && matchesType;
    });
}
