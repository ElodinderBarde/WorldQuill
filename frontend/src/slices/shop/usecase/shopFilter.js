import { allowedLocationIds } from './placeFilter.js';
import { shopGroupOf } from './shopTypeGroups.js';

// sort: order of the shop table (shopTable.js), not a filter; it is kept here so that it comes back with the filters.
export const EMPTY_SHOP_FILTERS = { worldId: '', factionName: '', kind: '', placeId: '', groupId: '', typeId: '', sort: '' };

/**
 * Shops at the places that the place filter allows (see placeFilter.js), of the selected group and type.
 * Empty filter values match all shops. A shop without place is visible only while no place filter is set.
 */
export function filterShops(shops, filters, places = []) {
    const allowedIds = allowedLocationIds(places, filters);
    return shops.filter((shop) => {
        const matchesPlace = !allowedIds || (shop.locationId != null && allowedIds.has(String(shop.locationId)));
        const matchesGroup = !filters.groupId || shopGroupOf(shop.shopTypeName) === filters.groupId;
        const matchesType = !filters.typeId || String(shop.shopTypeId) === String(filters.typeId);
        return matchesPlace && matchesGroup && matchesType;
    });
}
