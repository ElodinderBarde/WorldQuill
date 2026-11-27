// Maps shop responses of the backend (ShopDTO, CityDTO, ShopType, ShopItemDTO) to view models and options.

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

/** Options of GET /api/locations/cities (CityDTO): the value is the location id of the city. */
export function toCityOptions(cities) {
    return (cities || []).map((city) => ({ value: String(city.id), label: city.cityName }));
}

/** Options of GET /api/shop-types (ShopType entity). */
export function toShopTypeOptions(types) {
    return (types || []).map((type) => ({ value: String(type.id), label: type.name }));
}

/** Quantity of a shop item (ShopItemDTO.quantity can be null). */
export const shopItemQuantity = (shopItem) => shopItem.quantity ?? 0;
