// Shared state of one generation (the "site") and the element factories. Meters, angles in radians inside, degrees in
// the elements. Every free place test goes through isFree, so roads, rivers, walls, plazas and water block stamps.

import { ELEMENT_TYPE, FILL_MODE } from '../mapDocument.js';
import { PATTERN_PRESETS } from '../patterns/backgroundPatterns.js';
import { boxInsideRect, boxCorners, pointInPolygon } from './geometry.js';
import { createSpatialIndex } from './spatialIndex.js';

const INDEX_CELL_M = 16;
const EDGE_MARGIN_M = 1;

export const SEGMENT_KIND = Object.freeze({ ROAD: 'ROAD', RIVER: 'RIVER', WALL: 'WALL' });

/** Drawing order of the terrain elements (first = bottom). */
const TERRAIN_ORDER = ['ground', 'fields', 'forest', 'water', 'river', 'wall', 'lanes', 'streets', 'roads', 'plazas'];

export const preset = (id) => ({ ...PATTERN_PRESETS.find((entry) => entry.id === id).style });
export const toDegrees = (radians) => ((radians * 180) / Math.PI + 360) % 360;

export function createSite({ widthM, heightM, choices, catalog, aspectOf, random, newId }) {
    return {
        widthM, heightM, choices, catalog, aspectOf, random, newId,
        index: createSpatialIndex(INDEX_CELL_M),
        terrainParts: Object.fromEntries(TERRAIN_ORDER.map((part) => [part, []])),
        objects: [],
        buildings: [],
        streets: [],
        rivers: [],
        water: [],
        forests: [],
        plazas: [],
        mainPlaza: null,
        ground: null,
        center: null,
        radius: 0,
    };
}

// Streets and plazas get a layer of their own in the map (settlementCommand), above the terrain.
const STREET_LAYER_PARTS = new Set(['lanes', 'streets', 'roads', 'plazas']);

/** Ground, fields, forest, water, river and wall, in drawing order. */
export const terrainOf = (site) => TERRAIN_ORDER.filter((part) => !STREET_LAYER_PARTS.has(part))
    .flatMap((part) => site.terrainParts[part]);

/** Lanes, streets, main roads and plazas, in drawing order (lanes below the main roads, plazas on top). */
export const streetsOf = (site) => TERRAIN_ORDER.filter((part) => STREET_LAYER_PARTS.has(part))
    .flatMap((part) => site.terrainParts[part]);

export function addTerrain(site, part, element) {
    site.terrainParts[part].push(element);
    return element;
}

export const insideMap = (site, x, y, margin = 0) => x >= margin && y >= margin && x <= site.widthM - margin && y <= site.heightM - margin;

export const clampToMap = (site, x, y) => [Math.min(site.widthM, Math.max(0, x)), Math.min(site.heightM, Math.max(0, y))];

export const inWater = (site, x, y) => site.water.some((ring) => pointInPolygon(x, y, ring));

/**
 * Radius of a plaza toward a direction (radians). A plaza is { x, y, radius, outer, radii }: radii[i] is the distance
 * of corner i at the angle 2 * PI * i / radii.length; between two corners the radius is interpolated.
 */
export function plazaRadiusToward(plaza, angle) {
    const count = plaza.radii.length;
    const turns = angle / (2 * Math.PI);
    const position = (turns - Math.floor(turns)) * count;
    const corner = Math.floor(position) % count;
    const share = position - Math.floor(position);
    return plaza.radii[corner] * (1 - share) + plaza.radii[(corner + 1) % count] * share;
}

/** True when the point lies on the plaza or closer to its edge than margin. */
export const inPlaza = (plaza, x, y, margin = 0) =>
    Math.hypot(x - plaza.x, y - plaza.y) < plazaRadiusToward(plaza, Math.atan2(y - plaza.y, x - plaza.x)) + margin;

/** Search radius for rivers: wider than the widest river with its bank. */
const RIVER_SEARCH_M = 16;

/** Nearest river segment whose bank is closer to the point than margin; null when no river is that close. */
export function riverNear(site, x, y, margin) {
    const hit = site.index.nearestSegment(x, y, RIVER_SEARCH_M + margin, (segment) => segment.kind === SEGMENT_KIND.RIVER);
    return hit && hit.distance < hit.segment.half + margin ? hit : null;
}

/**
 * True when a stamp fits there. gap: free space to other stamps (negative: they may touch). roadGap: free space to
 * roads, rivers and walls beyond their half width.
 */
export function isFree(site, box, { gap = 0.5, roadGap = 0.5 } = {}) {
    if (!boxInsideRect(box, site.widthM, site.heightM, EDGE_MARGIN_M)) return false;
    if (site.index.boxBlocked(box, gap)) return false;
    if (site.index.boxNearSegment(box, roadGap)) return false;
    const reach = Math.max(box.w, box.h) / 2;
    if (site.plazas.some((plaza) => inPlaza(plaza, box.x, box.y, reach))) return false;
    return !boxCorners(box).some(([x, y]) => inWater(site, x, y)) && !inWater(site, box.x, box.y);
}

/** Size of a stamp: the longer side within the size range of the asset (share of the range), aspect from its picture. */
export function stampSize(site, asset, share) {
    const longer = asset.sizeMinMeters + site.random.next() * share * (asset.sizeMaxMeters - asset.sizeMinMeters);
    return sizeWithAspect(site, asset, longer);
}

export function sizeWithAspect(site, asset, longer) {
    const ratio = site.aspectOf(asset) ?? asset.footprintCellsWide / asset.footprintCellsHigh;
    return ratio >= 1 ? { w: longer, h: longer / ratio } : { w: longer * ratio, h: longer };
}

/**
 * Adds the stamp and blocks its place. shrink: share of the stamp that blocks later stamps (tree crowns overlap).
 * flipX: mirrored picture (more variety from the same stamp). fields: extra fields of the stamp (shopName).
 */
export function addStamp(site, asset, box, { shrink = 1, flipX = false, fields } = {}) {
    site.index.addBox({ ...box, w: box.w * shrink, h: box.h * shrink });
    const stamp = {
        id: site.newId(), type: ELEMENT_TYPE.STAMP, assetId: asset.id, x: box.x, y: box.y, w: box.w, h: box.h,
        rotation: toDegrees(box.angle), opacity: 1,
    };
    if (flipX) stamp.flipX = true;
    if (fields) Object.assign(stamp, fields);
    site.objects.push(stamp);
    return stamp;
}

/** Places the stamp when the place is free; true when placed. */
export function tryStamp(site, asset, box, { gap, roadGap, shrink, flipX, fields } = {}) {
    if (!isFree(site, box, { gap, roadGap })) return false;
    addStamp(site, asset, box, { shrink, flipX, fields });
    return true;
}

/** Stamp with its longer side clamped into the asset range, placed even on a blocked place (well, bridge, harbour). */
export function forceStamp(site, asset, x, y, longer, angle) {
    const clamped = Math.min(asset.sizeMaxMeters, Math.max(asset.sizeMinMeters, longer));
    return addStamp(site, asset, { x, y, ...sizeWithAspect(site, asset, clamped), angle });
}

export function pathElement(site, points, style, round, closed = false) {
    return { id: site.newId(), type: ELEMENT_TYPE.PATH, points, closed, style, round };
}

export function areaElement(site, points, pattern, round, stroke = null) {
    return {
        id: site.newId(), type: ELEMENT_TYPE.AREA, points, round, stroke,
        fill: { mode: FILL_MODE.PATTERN, color: pattern.base, pattern, textureAssetId: null, tileM: 2, opacity: 1 },
    };
}

/** Closed, wobbly ring around a center: count corners, radius r, noise share of r. */
export function blobRing(site, cx, cy, r, count, noise) {
    const radii = Array.from({ length: count }, () => r * site.random.range(1 - noise, 1 + noise));
    // Neighbours pull each other: a soft blob, no spikes.
    const smooth = radii.map((value, i) => (radii[(i + count - 1) % count] + 2 * value + radii[(i + 1) % count]) / 4);
    return smooth.flatMap((radius, i) => {
        const angle = (2 * Math.PI * i) / count;
        return clampToMap(site, cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    });
}
