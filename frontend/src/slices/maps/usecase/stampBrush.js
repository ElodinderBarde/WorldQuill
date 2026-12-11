// Stamp brush ("Stempelpinsel"): dragging over the map scatters stamps of a preset (trees, rocks, bushes).
// Pure functions: presets, the stamps of a preset in the library, and the scatter step with a minimum distance
// (dart throwing, a simple Poisson disk sampling) and a seeded random source.

import { ELEMENT_TYPE } from './mapDocument.js';

const SYSTEM_PREFIX = 'system-';
const STAMP_SECTIONS = new Set(['DECO', 'TERRAIN', 'STRUCTURE', 'BUILDING', 'INTERIOR']);

/**
 * Presets. prefixes and keys name the shipped stamps (key in the library = "system-" + key of the manifest); fallback
 * finds similar stamps by key or name when none of them exists (older library, own uploads).
 * spacing: distance between two stamp centres as multiple of the sum of their radii (1 = the outlines touch,
 * below 1 the crowns overlap). sizeShare: default size range as share of the size range of the asset.
 */
export const STAMP_BRUSH_PRESETS = Object.freeze([
    {
        id: 'FOREST_LIGHT', label: 'Wald licht', prefixes: ['ls-tree-'], keys: ['hd-tree', 'hd-tree-small'],
        fallback: /tree|baum/i, spacing: 1.9, sizeShare: [0.3, 0.9],
    },
    {
        id: 'FOREST_MEDIUM', label: 'Wald mittel', prefixes: ['ls-tree-'], keys: ['hd-tree', 'hd-tree-small'],
        fallback: /tree|baum/i, spacing: 1.15, sizeShare: [0.3, 0.9],
    },
    {
        id: 'FOREST_DENSE', label: 'Wald dicht', prefixes: ['ls-tree-'], keys: ['hd-tree', 'hd-tree-small'],
        fallback: /tree|baum/i, spacing: 0.7, sizeShare: [0.35, 1],
    },
    {
        id: 'ROCKS', label: 'Steine verteilen', prefixes: ['ls-rock-'], keys: ['hd-rock', 'hd-rocks', 'hd-pebbles'],
        fallback: /rock|pebble|stein|fels|kiesel/i, spacing: 1.6, sizeShare: [0, 0.6],
    },
    {
        id: 'BUSHES', label: 'Büsche', prefixes: ['ls-bush-', 'ls-shrub-'], keys: ['hd-bush', 'bush'],
        fallback: /bush|shrub|busch|strauch/i, spacing: 1.1, sizeShare: [0.2, 0.8],
    },
]);

export const stampBrushPreset = (id) => STAMP_BRUSH_PRESETS.find((preset) => preset.id === id) ?? STAMP_BRUSH_PRESETS[0];

export const DEFAULT_STAMP_BRUSH = Object.freeze({
    presetId: 'FOREST_MEDIUM',
    radiusM: 12,
    /** Factor on the preset spacing: 2 = twice as many stamps per area (half the distance). */
    density: 1,
    /** Size range as share of the size range of each asset (0 = smallest, 1 = largest allowed size). */
    sizeMin: 0.3,
    sizeMax: 0.9,
    randomRotation: true,
    randomMirror: true,
});

export const MIN_DENSITY = 0.25;
export const MAX_DENSITY = 3;
/** Throws per dab per stamp that would fit into the brush circle; more throws fill gaps closer. */
const THROWS_PER_FIT = 2;
const MAX_THROWS_PER_DAB = 80;
const FULL_TURN = 360;
const MIRROR_CHANCE = 0.5;

const isStampAsset = (asset) => STAMP_SECTIONS.has(asset.section);

/**
 * Stamps of the library that the preset scatters: the named system stamps; without them the stamps whose key or name
 * fits the fallback. Empty when the library has nothing that fits.
 */
export function presetAssets(preset, assets) {
    const stamps = assets.filter(isStampAsset);
    const named = stamps.filter((asset) => {
        const key = asset.key ?? '';
        if (!key.startsWith(SYSTEM_PREFIX)) return false;
        const plain = key.slice(SYSTEM_PREFIX.length);
        return preset.keys.includes(plain) || preset.prefixes.some((prefix) => plain.startsWith(prefix));
    });
    if (named.length > 0) return named;
    return stamps.filter((asset) => preset.fallback.test(asset.key ?? '') || preset.fallback.test(asset.name ?? ''));
}

/** Radius of the footprint of a stamp (half of its longer side): the distance rule works with circles. */
export const footprintRadius = (stamp) => Math.max(stamp.w, stamp.h) / 2;

/**
 * Footprints of the stamps that count for the distance rule: stamps of the given assets (the preset) within reach of
 * the point. Returns [{ x, y, r }].
 */
export function nearbyFootprints(elements, assetIds, x, y, reach) {
    return elements
        .filter((element) => element.type === ELEMENT_TYPE.STAMP && assetIds.has(element.assetId))
        .map((stamp) => ({ x: stamp.x, y: stamp.y, r: footprintRadius(stamp) }))
        .filter((circle) => Math.hypot(circle.x - x, circle.y - y) <= reach + circle.r);
}

/** Size of a scattered stamp: the longer side within the chosen share of the asset range, aspect from the picture. */
function scatterSize(asset, aspect, share) {
    const longer = asset.sizeMinMeters + share * (asset.sizeMaxMeters - asset.sizeMinMeters);
    const ratio = aspect ?? asset.footprintCellsWide / asset.footprintCellsHigh;
    return ratio >= 1 ? { w: longer, h: longer / ratio } : { w: longer * ratio, h: longer };
}

/** Uniform random point in a circle. */
function pointInCircle(random, center, radius) {
    const distance = radius * Math.sqrt(random.next());
    const angle = random.next() * 2 * Math.PI;
    return { x: center.x + Math.cos(angle) * distance, y: center.y + Math.sin(angle) * distance };
}

/**
 * One dab of the brush at center: new stamp elements that keep the minimum distance to each other and to the
 * footprints of existing stamps (occupied). The caller passes occupied for the stamps of the preset under the
 * brush, plus the stamps of this drag; so repeated passes over the same place add no clumps.
 *
 * settings: { radiusM, density, sizeMin, sizeMax, randomRotation, randomMirror }
 * candidates: assets of the preset; aspectOf(asset): width / height of the picture or null;
 * random: { next, range, pick } (generation/random.js); newId: function; inside(x, y): optional map bounds test.
 * Returns the new stamps (may be empty).
 */
export function scatterDab({ center, settings, preset, candidates, occupied, aspectOf, random, newId, inside = () => true }) {
    if (candidates.length === 0) return [];
    const spacing = preset.spacing / Math.min(MAX_DENSITY, Math.max(MIN_DENSITY, settings.density));
    const low = Math.min(settings.sizeMin, settings.sizeMax);
    const high = Math.max(settings.sizeMin, settings.sizeMax);
    const meanRadius = candidates.reduce((sum, asset) => sum + footprintRadius(scatterSize(asset, null, (low + high) / 2)), 0) / candidates.length;
    const cellRadius = Math.max(meanRadius * spacing, 1e-3);
    const fits = (settings.radiusM * settings.radiusM) / (cellRadius * cellRadius);
    const throws = Math.min(MAX_THROWS_PER_DAB, Math.max(1, Math.ceil(fits * THROWS_PER_FIT)));
    const circles = [...occupied];
    const placed = [];
    for (let i = 0; i < throws; ++i) {
        const asset = random.pick(candidates);
        const size = scatterSize(asset, aspectOf(asset), random.range(low, high));
        const r = Math.max(size.w, size.h) / 2;
        const point = pointInCircle(random, center, settings.radiusM);
        if (!inside(point.x, point.y)) continue;
        const free = circles.every((circle) => Math.hypot(circle.x - point.x, circle.y - point.y) >= (circle.r + r) * spacing);
        if (!free) continue;
        circles.push({ x: point.x, y: point.y, r });
        const stamp = {
            id: newId(), type: ELEMENT_TYPE.STAMP, assetId: asset.id, x: point.x, y: point.y, w: size.w, h: size.h,
            rotation: settings.randomRotation ? Math.floor(random.next() * FULL_TURN) : 0, opacity: 1,
        };
        if (settings.randomMirror && random.next() < MIRROR_CHANCE) stamp.flipX = true;
        placed.push(stamp);
    }
    return placed;
}
