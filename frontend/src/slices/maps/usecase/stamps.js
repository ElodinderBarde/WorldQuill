// Size rules of stamps. Every asset has a smallest and a largest size in meters (longer side): a palace never gets
// the size of a small house, and a stretched small stamp looks wrong.

import { DEFAULT_CELL_METERS } from './grid.js';
import { ELEMENT_TYPE } from './mapDocument.js';

const MIN_SIDE_METERS = 0.05;

/** Width and height in meters when the stamp is placed: footprint x cell size, inside the limits of the asset. */
export function defaultStampSize(asset, cellMeters = DEFAULT_CELL_METERS, aspect = null) {
    const width = asset.footprintCellsWide * cellMeters;
    const height = asset.footprintCellsHigh * cellMeters;
    // The picture decides the aspect ratio when it is known (an SVG of 80 x 50 is not square).
    const ratio = aspect ?? width / height;
    const longer = Math.max(width, height);
    const size = ratio >= 1 ? { w: longer, h: longer / ratio } : { w: longer * ratio, h: longer };
    return clampStampSize(asset, size.w, size.h);
}

/**
 * Keeps the aspect ratio and brings the longer side into [sizeMinMeters, sizeMaxMeters].
 * Returns { w, h, clamped }; clamped = true when the wish was outside the limits (the UI shows a hint).
 */
export function clampStampSize(asset, width, height) {
    const w = Math.max(Math.abs(width), MIN_SIDE_METERS);
    const h = Math.max(Math.abs(height), MIN_SIDE_METERS);
    const longer = Math.max(w, h);
    const target = Math.min(Math.max(longer, asset.sizeMinMeters), asset.sizeMaxMeters);
    if (Math.abs(target - longer) < 1e-9) return { w, h, clamped: false };
    const factor = target / longer;
    return { w: w * factor, h: h * factor, clamped: true };
}

/** New stamp element at (x, y), centre point. Not mirrored: the optional field flipX is missing (see mirrorStamps). */
export function createStamp({ id, asset, x, y, cellMeters, aspect }) {
    const size = defaultStampSize(asset, cellMeters, aspect);
    return { id, type: ELEMENT_TYPE.STAMP, assetId: asset.id, x, y, w: size.w, h: size.h, rotation: 0, opacity: 1 };
}

/** Normalises an angle to 0 <= angle < 360. */
export const normalizeRotation = (degrees) => ((degrees % 360) + 360) % 360;
