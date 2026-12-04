// Daily routine of an NPC: choices for the target of one time of day (shop or marker of the place map).

const SHOP_PREFIX = 'shop:';
const MARKER_PREFIX = 'marker:';
const NO_TARGET = { shopId: null, markerId: null };

/** Visible name of a map marker, as on the map. */
export const markerLabel = (marker) => marker.label || marker.npcName || marker.shopName || `Marker ${marker.id}`;

/** Value of the target select for an entry of the routine: "shop:<id>", "marker:<id>" or "". */
export function targetValue(entry) {
    if (entry.shopId != null) return `${SHOP_PREFIX}${entry.shopId}`;
    if (entry.markerId != null) return `${MARKER_PREFIX}${entry.markerId}`;
    return '';
}

/** Shop and marker id of a select value; both null for "". */
export function parseTarget(value) {
    if (value.startsWith(SHOP_PREFIX)) return { ...NO_TARGET, shopId: Number(value.slice(SHOP_PREFIX.length)) };
    if (value.startsWith(MARKER_PREFIX)) return { ...NO_TARGET, markerId: Number(value.slice(MARKER_PREFIX.length)) };
    return NO_TARGET;
}

const byLabel = (left, right) => left.label.localeCompare(right.label, 'de');
const sameWorld = (shop, worldId) => worldId == null || shop.campaignId == null || shop.campaignId === worldId;

/**
 * Targets of one place: its shops and the markers of its map. Without a place: all shops of the world (the place only
 * filters). A marker that shows a listed shop is left out, so the shop appears once.
 */
export function targetOptions({ locationId, worldId, shops, markers }) {
    const shopsHere = shops.filter((shop) => sameWorld(shop, worldId) && (locationId == null || shop.locationId === locationId));
    const listedShopIds = new Set(shopsHere.map((shop) => shop.id));
    const markersHere = locationId == null ? [] : markers.filter((marker) => !listedShopIds.has(marker.shopId));
    return {
        shops: shopsHere.map((shop) => ({ value: `${SHOP_PREFIX}${shop.id}`, label: shop.name })).sort(byLabel),
        markers: markersHere.map((marker) => ({ value: `${MARKER_PREFIX}${marker.id}`, label: markerLabel(marker) })).sort(byLabel),
    };
}
