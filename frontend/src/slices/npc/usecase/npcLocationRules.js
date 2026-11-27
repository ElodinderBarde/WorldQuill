// Which shop types and shops the NPC create form offers for the selected location.

const toId = (value) => parseInt(value, 10);

export function shopTypesAtLocation(shopTypes, shops, location) {
    return shopTypes.filter((type) =>
        shops.some((shop) => shop.locationId === toId(location) && shop.shopTypeId === type.id)
    );
}

export function shopsAtLocationOfType(shops, location, shopType) {
    return (shops || []).filter((shop) =>
        shop.locationId != null
        && shop.shopTypeId != null
        && shop.locationId === toId(location)
        && shop.shopTypeId === toId(shopType)
    );
}
