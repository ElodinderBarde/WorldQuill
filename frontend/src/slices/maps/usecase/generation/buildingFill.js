// Fills a drawn area with houses, like the field fill: rows turned by the direction, the houses of a row side by side
// with the gap between them. A house stands only where it lies fully inside the outline and keeps the gap to the
// other houses. All houses form one group. Pure, meters.
//
// Why rows and not a grid of plots: a plot of the largest house size plus the gap left most of every plot empty
// (a 10 x 5 m house on a 13 x 13 m plot) and a plot over the edge stayed empty. Rows pack each house right after the
// one before and step along the edge in small steps, so the area is filled densely.

import { ELEMENT_TYPE } from '../mapDocument.js';
import { boxCorners, boxesOverlap, grownBox, pointInPolygon, polygonArea, segmentCrossing } from './geometry.js';
import { toDegrees } from './site.js';

export const DEFAULT_BUILDING_GAP_M = 3;
export const MAX_BUILDING_GAP_M = 30;
/** Choices of the dialog: share of the places in a row that get a house (1 = every place that fits). */
export const BUILDING_DENSITY = Object.freeze({ DENSE: 'DENSE', NORMAL: 'NORMAL', LOOSE: 'LOOSE' });
export const BUILDING_DENSITY_SHARE = Object.freeze({ DENSE: 1, NORMAL: 0.85, LOOSE: 0.6 });
export const BUILDING_DENSITY_LABEL = Object.freeze({ DENSE: 'Dicht', NORMAL: 'Normal', LOOSE: 'Locker' });
export const DEFAULT_BUILDING_DENSITY = BUILDING_DENSITY.DENSE;
/** Step along a row or across the rows when a house does not fit there (edge of the outline). */
const SEARCH_STEP_M = 1;
/** Turn of a single house off the direction of the rows, radians. */
const MAX_TURN = 0.08;
const HALF_TURN = Math.PI;
const DEGREES_PER_RADIAN = 180 / Math.PI;
/** Houses exactly one gap apart touch with their grown boxes; rounding must not count that as overlap. */
const TOUCH_TOLERANCE_M = 1e-6;

/** Size of a house: the longer side inside the size range of the asset, aspect from its picture or its footprint. */
function houseSize(asset, aspectOf, random) {
    const longer = asset.sizeMinMeters + random.next() * (asset.sizeMaxMeters - asset.sizeMinMeters);
    const ratio = aspectOf(asset) ?? asset.footprintCellsWide / asset.footprintCellsHigh;
    return ratio >= 1 ? { w: longer, h: longer / ratio } : { w: longer * ratio, h: longer };
}

/** True when the corners lie inside the outline and no side of the box crosses its edge (concave outlines). */
function boxInside(corners, outline) {
    if (!corners.every(([x, y]) => pointInPolygon(x, y, outline))) return false;
    return corners.every(([ax, ay], index) => {
        const [bx, by] = corners[(index + 1) % corners.length];
        for (let i = 0, j = outline.length - 2; i < outline.length; j = i, i += 2) {
            if (segmentCrossing(ax, ay, bx, by, outline[j], outline[j + 1], outline[i], outline[i + 1])) return false;
        }
        return true;
    });
}

/** Frame of the rows: u runs along a row, v across the rows; bounds of the outlines in u and v. */
function rowFrame(outlines, angle) {
    const points = outlines.flatMap((flat) => flat.flatMap((value, index) => (index % 2 === 0 ? [[value, flat[index + 1]]] : [])));
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const us = points.map(([x, y]) => x * cos + y * sin);
    const vs = points.map(([x, y]) => -x * sin + y * cos);
    return {
        u0: Math.min(...us), u1: Math.max(...us), v0: Math.min(...vs), v1: Math.max(...vs),
        toMap: (u, v) => ({ x: u * cos - v * sin, y: u * sin + v * cos }),
    };
}

/**
 * Houses inside the outlines (flat point lists). options: { pickHouse(random) => asset or null, aspectOf(asset),
 * angleDeg (direction of the rows), gapM, density (a BUILDING_DENSITY key or a share 0..1), random, newId }.
 * Returns the stamps, all with one new groupId; an empty list when no house fits.
 */
export function fillWithBuildings(outlines, { pickHouse, aspectOf, angleDeg, gapM, density = DEFAULT_BUILDING_DENSITY, random, newId }) {
    const usable = outlines.filter((flat) => flat.length >= 6 && polygonArea(flat) > 0);
    if (usable.length === 0 || !pickHouse(random)) return [];
    const share = typeof density === 'string' ? BUILDING_DENSITY_SHARE[density] ?? 1 : density;
    const angle = angleDeg / DEGREES_PER_RADIAN;
    const frame = rowFrame(usable, angle);
    const margin = gapM / 2 - TOUCH_TOLERANCE_M;
    const keepsGap = (house, others) => !others.some((other) => boxesOverlap(grownBox(house, margin), grownBox(other, margin)));
    const fits = (house, neighbours) => usable.some((outline) => boxInside(boxCorners(house), outline)) && keepsGap(house, neighbours);
    const groupId = newId();
    const stamps = [];
    let previousRow = [];
    let row = 0;
    for (let v = frame.v0; v < frame.v1;) {
        // Every other row faces the other way: the houses of two rows turn their fronts to the lane between them.
        const facing = row % 2 === 0 ? 0 : HALF_TURN;
        const placed = [];
        let depth = 0;
        let asset = pickHouse(random);
        let size = asset && houseSize(asset, aspectOf, random);
        for (let u = frame.u0; asset && u + size.w <= frame.u1 + SEARCH_STEP_M;) {
            const center = frame.toMap(u + size.w / 2, v + size.h / 2);
            const straight = { ...center, ...size, angle: angle + facing };
            const turned = { ...straight, angle: straight.angle + random.range(-MAX_TURN, MAX_TURN) };
            const neighbours = [...previousRow, ...placed];
            const house = [turned, straight].find((candidate) => fits(candidate, neighbours));
            if (!house) {
                u += SEARCH_STEP_M;
                continue;
            }
            if (random.next() < share) {
                placed.push(house);
                stamps.push({
                    id: newId(), type: ELEMENT_TYPE.STAMP, assetId: asset.id, x: house.x, y: house.y, w: house.w, h: house.h,
                    rotation: toDegrees(house.angle), opacity: 1, groupId,
                });
            }
            depth = Math.max(depth, size.h);
            u += size.w + gapM;
            asset = pickHouse(random);
            size = asset && houseSize(asset, aspectOf, random);
        }
        if (depth > 0) {
            previousRow = placed;
            ++row;
            v += depth + gapM;
        } else {
            v += SEARCH_STEP_M;
        }
    }
    return stamps;
}
