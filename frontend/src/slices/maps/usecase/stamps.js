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

// Stretching. Terrain (cliffs, elevations), structures, hedges and walls may get a width and a length of their own.
// The element marks it with the optional field stretched: true. A missing field means "proportional", so older
// documents stay valid without migration. Every renderer draws w x h anyway; the field decides the size rules and
// what the properties panel shows.

/** The longer side of a stretched stamp may reach this multiple of the largest size of its asset (a long hedge). */
export const STRETCH_LIMIT = 10;
const STRETCH_SECTIONS = new Set(['TERRAIN', 'STRUCTURE']);
const STRETCH_KEY = /hedge|wall|cliff/i;
/** Scale factors closer than this share count as proportional (rounding of the transformer). */
const RATIO_TOLERANCE = 1e-3;
const SIZE_EPSILON = 1e-9;

/** True when the asset may be stretched (independent width and length). */
export const isStretchable = (asset) => Boolean(asset) && (STRETCH_SECTIONS.has(asset.section) || STRETCH_KEY.test(asset.key ?? ''));

export const isStretched = (element) => element.stretched === true;

const clampTo = (value, low, high) => Math.min(Math.max(value, low), high);

/**
 * Size rules of a stretched stamp: the longer side lies in [sizeMinMeters, sizeMaxMeters x STRETCH_LIMIT], the shorter
 * side in [MIN_SIDE_METERS, sizeMaxMeters]. Each side is clamped on its own. Returns { w, h, clamped }.
 */
export function clampStretchedSize(asset, width, height) {
    const w = Math.abs(width);
    const h = Math.abs(height);
    const longer = clampTo(Math.max(w, h), asset.sizeMinMeters, asset.sizeMaxMeters * STRETCH_LIMIT);
    const shorter = clampTo(Math.min(w, h), MIN_SIDE_METERS, asset.sizeMaxMeters);
    const size = w >= h ? { w: longer, h: shorter } : { w: shorter, h: longer };
    const clamped = Math.abs(size.w - w) > SIZE_EPSILON || Math.abs(size.h - h) > SIZE_EPSILON;
    return { ...size, clamped };
}

function withStretch(element, stretched) {
    const { stretched: _WAS, ...rest } = element;
    return stretched ? { ...rest, stretched: true } : rest;
}

/**
 * Stamp after a transform with the scale factors of the transformer (signs ignored). An uneven scale stretches a
 * stretchable stamp; a stretched stamp stays stretched. asset null (deleted asset): no limits.
 * Returns { stamp, clamped }.
 */
export function scaledStamp(element, asset, scaleX, scaleY) {
    const sx = Math.abs(scaleX);
    const sy = Math.abs(scaleY);
    const wish = { w: element.w * sx, h: element.h * sy };
    if (!asset) return { stamp: { ...element, ...wish }, clamped: false };
    const uneven = Math.abs(sx - sy) > RATIO_TOLERANCE * Math.max(sx, sy);
    const stretched = isStretchable(asset) && (isStretched(element) || uneven);
    const size = stretched ? clampStretchedSize(asset, wish.w, wish.h) : clampStampSize(asset, wish.w, wish.h);
    return { stamp: withStretch({ ...element, w: size.w, h: size.h }, stretched), clamped: size.clamped };
}

/** Stretched stamp with a new width (w) or length (h) in meters. Returns { stamp, clamped }. */
export function stretchStamp(element, asset, fields) {
    const wish = { w: fields.w ?? element.w, h: fields.h ?? element.h };
    const size = asset ? clampStretchedSize(asset, wish.w, wish.h) : { ...wish, clamped: false };
    return { stamp: withStretch({ ...element, w: size.w, h: size.h }, true), clamped: size.clamped };
}

/**
 * The stamp with the aspect ratio of its picture again: the longer side stays, the other follows the picture.
 * aspect: width / height of the picture, null when unknown (then the footprint of the asset decides).
 */
export function proportionalStamp(element, asset, aspect) {
    const ratio = aspect ?? (asset ? asset.footprintCellsWide / asset.footprintCellsHigh : element.w / element.h);
    const longer = Math.max(element.w, element.h);
    const wish = ratio >= 1 ? { w: longer, h: longer / ratio } : { w: longer * ratio, h: longer };
    const size = asset ? clampStampSize(asset, wish.w, wish.h) : wish;
    return withStretch({ ...element, w: size.w, h: size.h }, false);
}

/** New stamp element at (x, y), centre point. Not mirrored: the optional field flipX is missing (see mirrorStamps). */
export function createStamp({ id, asset, x, y, cellMeters, aspect }) {
    const size = defaultStampSize(asset, cellMeters, aspect);
    return { id, type: ELEMENT_TYPE.STAMP, assetId: asset.id, x, y, w: size.w, h: size.h, rotation: 0, opacity: 1 };
}

/** Normalises an angle to 0 <= angle < 360. */
export const normalizeRotation = (degrees) => ((degrees % 360) + 360) % 360;
