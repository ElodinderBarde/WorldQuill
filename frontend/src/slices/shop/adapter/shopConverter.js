// Maps shop responses to view models. The backend delivers different property names
// depending on the endpoint, therefore every accessor accepts several spellings.

export function toShopViewModel(shop) {
    return {
        id: shop.shopId ?? shop.id ?? null,
        name: shop.name,
        notes: shop.notes ?? null,
        shopTypeId: shop.shopType?.id ?? shop.shopTypeId ?? null,
        shopTypeName: shop.shopType?.name ?? shop.shopTypeName ?? null,
        locationId: shop.location?.id ?? shop.locationId ?? null,
        cityName: shop.location?.city?.cityName ?? shop.cityName ?? null,
        villageName: shop.location?.village?.name ?? shop.villageName ?? null,
        campaignId: shop.campaign?.id ?? shop.campaignId ?? null,
    };
}

export function toShopViewModels(shops) {
    return Array.isArray(shops) ? shops.map(toShopViewModel) : [];
}

const hasIdAndName = (option) => option.id !== undefined && option.id !== null && option.name;

export function toCityOptions(cities) {
    return (cities || [])
        .map((city) => ({ id: city?.id ?? city?.cityId ?? city?.cityID, name: city?.city_name ?? city?.cityName ?? city?.name }))
        .filter(hasIdAndName)
        .map((city) => ({ value: String(city.id), label: city.name }));
}

export function toShopTypeOptions(types) {
    return (types || [])
        .map((type) => ({ id: type?.id ?? type?.shopTypeId ?? type?.typeId, name: type?.name ?? type?.shopTypeName ?? type?.typeName }))
        .filter(hasIdAndName)
        .map((type) => ({ value: String(type.id), label: type.name }));
}

export const shopCityId = (shop) => shop?.locationId ?? shop?.cityId ?? shop?.location?.id;
export const shopTypeId = (shop) => shop?.shopTypeId ?? shop?.typeId ?? shop?.shopType?.id;
export const shopId = (shop) => shop?.shopId ?? shop?.id;

export const shopTypeName = (shop) => shop?.shopTypeName ?? shop?.typeName;
export const shopCityName = (shop) => shop?.cityName ?? shop?.city;

/** Quantity of a shop item; older responses use "menge". */
export const shopItemQuantity = (shopItem) => shopItem.menge ?? shopItem.quantity ?? 0;
