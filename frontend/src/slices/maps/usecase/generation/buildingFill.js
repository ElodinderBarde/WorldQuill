// Fills a drawn area with houses, like the field fill: a turned grid of plots, one house stamp per plot when it lies
// fully inside the outline and keeps the gap to the other houses. All houses form one group. Pure, meters.

import { ELEMENT_TYPE } from '../mapDocument.js';
import { boxCorners, boxesOverlap, grownBox, pointInPolygon, polygonArea } from './geometry.js';
import { toDegrees } from './site.js';

export const DEFAULT_BUILDING_GAP_M = 3;
export const MAX_BUILDING_GAP_M = 30;
/** Share of the plots that get a house (1 = every plot that fits). */
export const DEFAULT_BUILDING_DENSITY = 0.85;
/** Houses stand at most this share of the plot size off the plot center: rows, not a strict grid. */
const PLOT_JITTER = 0.15;
/** Turn of a single house off the direction of the rows, radians. */
const MAX_TURN = 0.08;
const HALF_TURN = Math.PI;
const DEGREES_PER_RADIAN = 180 / Math.PI;

function boundsOf(outlines) {
    const xs = outlines.flatMap((flat) => flat.filter((_, index) => index % 2 === 0));
    const ys = outlines.flatMap((flat) => flat.filter((_, index) => index % 2 === 1));
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

const insideAny = (outlines, x, y) => outlines.some((outline) => pointInPolygon(x, y, outline));

/** Size of a house: the longer side inside the size range of the asset, aspect from its picture or its footprint. */
function houseSize(asset, aspectOf, random) {
    const longer = asset.sizeMinMeters + random.next() * (asset.sizeMaxMeters - asset.sizeMinMeters);
    const ratio = aspectOf(asset) ?? asset.footprintCellsWide / asset.footprintCellsHigh;
    return ratio >= 1 ? { w: longer, h: longer / ratio } : { w: longer * ratio, h: longer };
}

/**
 * Houses inside the outlines (flat point lists). options: { pickHouse(random) => asset or null, aspectOf(asset),
 * angleDeg (direction of the rows), gapM, density (0..1), random, newId }. Returns the stamps, all with one new
 * groupId; an empty list when no house fits.
 */
export function fillWithBuildings(outlines, { pickHouse, aspectOf, angleDeg, gapM, density = DEFAULT_BUILDING_DENSITY, random, newId }) {
    const usable = outlines.filter((flat) => flat.length >= 6 && polygonArea(flat) > 0);
    const sample = pickHouse(random);
    if (usable.length === 0 || !sample) return [];
    const plot = sample.sizeMaxMeters + gapM;
    const box = boundsOf(usable);
    const center = { x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2 };
    const angle = angleDeg / DEGREES_PER_RADIAN;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const count = Math.ceil(Math.hypot(box.x1 - box.x0, box.y1 - box.y0) / 2 / plot) + 1;
    const groupId = newId();
    const placed = [];
    const stamps = [];
    for (let i = -count; i <= count; ++i) {
        for (let j = -count; j <= count; ++j) {
            const u = (i + random.range(-PLOT_JITTER, PLOT_JITTER)) * plot;
            const v = (j + random.range(-PLOT_JITTER, PLOT_JITTER)) * plot;
            const x = center.x + u * cos - v * sin;
            const y = center.y + u * sin + v * cos;
            const asset = random.next() < density && insideAny(usable, x, y) ? pickHouse(random) : null;
            if (!asset) continue;
            // Every other row faces the other way: the houses of two rows turn their fronts to the lane between them.
            const turn = (j % 2 === 0 ? 0 : HALF_TURN) + random.range(-MAX_TURN, MAX_TURN);
            const house = { x, y, ...houseSize(asset, aspectOf, random), angle: angle + turn };
            const fits = boxCorners(house).every(([cx, cy]) => insideAny(usable, cx, cy))
                && !placed.some((other) => boxesOverlap(grownBox(house, gapM / 2), grownBox(other, gapM / 2)));
            if (!fits) continue;
            placed.push(house);
            stamps.push({
                id: newId(), type: ELEMENT_TYPE.STAMP, assetId: asset.id, x, y, w: house.w, h: house.h,
                rotation: toDegrees(house.angle), opacity: 1, groupId,
            });
        }
    }
    return stamps;
}
