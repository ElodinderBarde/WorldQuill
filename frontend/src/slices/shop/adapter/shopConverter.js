// Maps shop responses of the backend (ShopDTO, ShopType, ShopItemDTO, MapPlaceDTO) to view models and options.

/** View model of a ShopDTO (GET /api/shops). */
export function toShopViewModel(shop) {
    return {
        id: shop.id,
        name: shop.name,
        notes: shop.notes ?? null,
        shopTypeId: shop.shopTypeId,
        shopTypeName: shop.shopTypeName ?? null,
        locationId: shop.locationId,
        locationName: shop.locationName ?? null,
        cityName: shop.cityName ?? null,
        campaignId: shop.campaignId ?? null,
    };
}

export function toShopViewModels(shops) {
    return Array.isArray(shops) ? shops.map(toShopViewModel) : [];
}

/** Map shop id -> counts of GET /api/shops/counts (ShopCountsDTO): employees, customers, itemEntries, itemQuantity. */
export const toShopCountsById = (rows) => new Map((Array.isArray(rows) ? rows : []).map((row) => [row.shopId, {
    employees: row.employees ?? 0,
    customers: row.customers ?? 0,
    itemEntries: row.itemEntries ?? 0,
    itemQuantity: row.itemQuantity ?? 0,
}]));

/** Map location id (as text) -> place name of GET /api/maps/places. */
export const toPlaceNames = (places) => new Map((places ?? []).filter((place) => place.name).map((place) => [String(place.id), place.name]));

/**
 * Name of the place of a shop: city, village, site or any other kind.
 * ShopDTO.locationName is not used: the backend returns the URL of the location map there when one is set.
 */
export const shopPlaceName = (shop, placeNames) =>
    (shop.locationId == null ? null : placeNames.get(String(shop.locationId))) ?? shop.cityName ?? null;

/** Options of GET /api/shop-types (ShopType entity). */
export function toShopTypeOptions(types) {
    return (types || []).map((type) => ({ value: String(type.id), label: type.name }));
}

/** Quantity of a shop item (ShopItemDTO.quantity can be null). */
export const shopItemQuantity = (shopItem) => shopItem.quantity ?? 0;
