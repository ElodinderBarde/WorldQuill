import { IMAGE_SUBJECT } from '@/slices/gallery/framework/api/galleryGateway.js';
import { toLocationDisplayName } from './locationConverter.js';

// A map frame names the map that is shown. All maps use the same markers and tools; a double click on a marker
// opens the map behind it (place or shop interior), "Zurück" closes it again.

export const FRAME_KIND = { PLACE: 'place', WORLD: 'world', SHOP: 'shop' };

/**
 * Scope of the markers (backend): a place, a world, one floor of a shop interior (gallery image), or the drawn floor
 * of a shop interior (id: the live Map Maker interior map).
 */
export const SCOPE_KIND = { PLACE: 'place', WORLD: 'world', FLOOR: 'floor', DRAWN_FLOOR: 'drawnFloor' };

/** Gallery subject of the map image of a frame. A shop has one image per floor. */
export const FRAME_IMAGE_SUBJECT = {
    [FRAME_KIND.PLACE]: IMAGE_SUBJECT.LOCATION_MAP,
    [FRAME_KIND.WORLD]: IMAGE_SUBJECT.WORLD_MAP,
    [FRAME_KIND.SHOP]: IMAGE_SUBJECT.SHOP_INTERIOR,
};

export const placeFrame = (location) => ({
    kind: FRAME_KIND.PLACE, id: location.locationId, title: toLocationDisplayName(location), location,
});

export const worldFrame = (world) => ({ kind: FRAME_KIND.WORLD, id: world.id, title: `Weltkarte ${world.campaignName}` });

/** floorId null: the first floor. */
export const shopFrame = (shopId, shopName, floorId = null) => ({ kind: FRAME_KIND.SHOP, id: shopId, title: `Interieur ${shopName}`, floorId });

/** Stable key of a frame; the floor is not part of it, so a change of the floor keeps the frame. */
export const frameKey = (frame) => (frame ? `${frame.kind}:${frame.id}` : 'none');

/**
 * Scope of the markers of a frame; a shop holds its markers per floor (floorId: shown image, or DRAWN_FLOOR_ID with
 * drawnMapId: the live interior map shown on the drawn floor).
 */
export function markerScope(frame, floorId, drawnMapId = null) {
    if (!frame) return null;
    if (frame.kind !== FRAME_KIND.SHOP) return { kind: frame.kind, id: frame.id };
    if (floorId === DRAWN_FLOOR_ID) return drawnMapId == null ? null : { kind: SCOPE_KIND.DRAWN_FLOOR, id: drawnMapId };
    return floorId == null ? null : { kind: SCOPE_KIND.FLOOR, id: floorId };
}

/** A marker opens a map: the linked place first, else the interior of the linked shop. */
export const leadsToMap = (marker) => Boolean(marker?.linkedLocationId || marker?.shopId);

/** Frame that a double click on the marker opens; null if the marker leads nowhere or the place is unknown. */
export function targetFrame(marker, locations) {
    if (marker.linkedLocationId) {
        const location = locations.find((entry) => entry.locationId === marker.linkedLocationId);
        return location ? placeFrame(location) : null;
    }
    return marker.shopId ? shopFrame(marker.shopId, marker.shopName) : null;
}

/** Name of a floor tab: the caption of the image, else "Stockwerk n". */
export const floorLabel = (floor, index) => floor.caption || `Stockwerk ${index + 1}`;

/** Floor of a shop interior that shows its live Map Maker interior (before the uploaded floor pictures). */
export const DRAWN_FLOOR_ID = 'karte';
export const DRAWN_FLOOR = Object.freeze({ id: DRAWN_FLOOR_ID, caption: 'Erdgeschoss (Karte)' });
