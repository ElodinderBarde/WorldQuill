import { shopCityId, shopTypeId } from '../adapter/shopConverter.js';

export const EMPTY_SHOP_FILTERS = { cityId: '', typeId: '' };

/** Shops of the selected city and type. Empty filter values match all shops. */
export function filterShops(shops, { cityId, typeId }) {
    return shops.filter((shop) => {
        const matchesCity = !cityId || String(shopCityId(shop)) === String(cityId);
        const matchesType = !typeId || String(shopTypeId(shop)) === String(typeId);
        return matchesCity && matchesType;
    });
}
