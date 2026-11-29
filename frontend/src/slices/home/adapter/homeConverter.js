import { compareByName, sortedBy } from '@/core/usecase/sorting.js';

const sameId = (left, right) => Number(left) === Number(right);

/** Distinct shop types of the shops at a location, sorted by name. */
export function toShopTypesAtLocation(shops, locationId) {
    const typesById = new Map();
    shops
        .filter((shop) => sameId(shop.locationId, locationId))
        .forEach((shop) => {
            if (!typesById.has(shop.shopTypeId)) {
                typesById.set(shop.shopTypeId, { id: shop.shopTypeId, name: shop.shopTypeName });
            }
        });
    return sortedBy(Array.from(typesById.values()), compareByName);
}

/** All shops at a location, sorted by name (choice of the map markers). */
export function toShopsAtLocation(shops, locationId) {
    return sortedBy(shops.filter((shop) => sameId(shop.locationId, locationId)), compareByName);
}

/** Shop type of a shop in the shape of the selection: { id, name }, or null without type. */
export const toShopTypeOf = (shop) => (shop?.shopTypeId != null ? { id: shop.shopTypeId, name: shop.shopTypeName } : null);

/** Shops at a location with a shop type, sorted by name. */
export function toShopsAtLocationOfType(shops, locationId, shopTypeId) {
    return sortedBy(
        shops.filter((shop) => sameId(shop.locationId, locationId) && sameId(shop.shopTypeId, shopTypeId)),
        compareByName
    );
}
