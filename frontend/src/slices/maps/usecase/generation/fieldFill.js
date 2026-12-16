// Fills a drawn area with a patchwork of fields, as the settlement generator does around a village: a jittered grid,
// turned by the direction, cut at the outline, with a gap and a hedge between the fields. Every field is an area of
// its own (own look), all of them in one group: they move together and keep their looks. Pure.

import { PATTERN_PRESETS } from '../patterns/backgroundPatterns.js';
import { clipToConvex, distanceToLine, pointInPolygon, polygonArea, shrinkPolygon } from './geometry.js';
import { weightedPick } from './random.js';
import { areaElement, preset } from './site.js';

/** Pattern presets of the fields with their share. */
export const FIELD_KINDS = Object.freeze([['field-wheat', 0.3], ['field-plowed', 0.3], ['field-green', 0.25], ['pasture', 0.15]]);
export const FIELD_HEDGE = Object.freeze({ color: '#4E6A36', widthM: 0.8 });
export const DEFAULT_FIELD_GAP_M = 2.2;
export const MIN_FIELD_SIZE_M = 4;
export const MAX_FIELD_SIZE_M = 200;
const FIELD_JITTER = 0.22;
const FIELD_ROUND = 0.15;
/** Pieces smaller than this share of a full field (or of the whole outline) are dropped. */
const MIN_FIELD_SHARE = 0.2;
const MIN_SUGGESTED_M = 8;
const MAX_SUGGESTED_M = 60;
const FIELDS_PER_SIDE = 3;
/** A cell over a bay of a concave outline is split into quarters at most this often. */
const MAX_SPLITS = 2;
const QUARTERS = 4;
const ON_EDGE_M = 1e-6;
const DEGREES_PER_RADIAN = 180 / Math.PI;

export const fieldKindLabel = (id) => PATTERN_PRESETS.find((entry) => entry.id === id)?.label ?? id;

/** Field size for an outline: about three fields across, within sensible limits. */
export function suggestedFieldSize(outline) {
    const side = Math.sqrt(polygonArea(outline)) / FIELDS_PER_SIDE;
    return Math.round(Math.min(MAX_SUGGESTED_M, Math.max(MIN_SUGGESTED_M, side)));
}

/** Direction of the longest edge of the outline in degrees: the fields follow it. */
export function longestEdgeAngle(outline) {
    let best = { length: -1, angle: 0 };
    for (let i = 0, j = outline.length - 2; i < outline.length; j = i, i += 2) {
        const dx = outline[i] - outline[j];
        const dy = outline[i + 1] - outline[j + 1];
        const length = Math.hypot(dx, dy);
        if (length > best.length) best = { length, angle: Math.atan2(dy, dx) * DEGREES_PER_RADIAN };
    }
    return Math.round(((best.angle % 180) + 180) % 180);
}

function boundsOf(outlines) {
    const xs = outlines.flatMap((flat) => flat.filter((_, index) => index % 2 === 0));
    const ys = outlines.flatMap((flat) => flat.filter((_, index) => index % 2 === 1));
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

/** Jittered grid cells (convex quads, flat points) that cover the box, turned by the angle. */
function gridCells(box, cellM, angleDeg, random) {
    const center = { x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2 };
    const angle = angleDeg / DEGREES_PER_RADIAN;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const count = Math.ceil(Math.hypot(box.x1 - box.x0, box.y1 - box.y0) / 2 / cellM) + 1;
    const vertices = new Map();
    const vertex = (i, j) => {
        const key = `${i},${j}`;
        if (!vertices.has(key)) {
            const u = (i + random.range(-FIELD_JITTER, FIELD_JITTER)) * cellM;
            const v = (j + random.range(-FIELD_JITTER, FIELD_JITTER)) * cellM;
            vertices.set(key, [center.x + u * cos - v * sin, center.y + u * sin + v * cos]);
        }
        return vertices.get(key);
    };
    const cells = [];
    for (let i = -count; i < count; ++i) {
        for (let j = -count; j < count; ++j) cells.push([vertex(i, j), vertex(i + 1, j), vertex(i + 1, j + 1), vertex(i, j + 1)].flat());
    }
    return cells;
}

/** True when every edge of the piece runs inside the outline or on its border (no zero-width bridge over a bay). */
function followsOutline(piece, outline) {
    const border = [...outline, outline[0], outline[1]];
    for (let i = 0, j = piece.length - 2; i < piece.length; j = i, i += 2) {
        const x = (piece[i] + piece[j]) / 2;
        const y = (piece[i + 1] + piece[j + 1]) / 2;
        if (!pointInPolygon(x, y, outline) && distanceToLine(x, y, border) > ON_EDGE_M) return false;
    }
    return true;
}

function quarters(cell) {
    const corner = (index) => [cell[2 * index], cell[2 * index + 1]];
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const [a, b, c, d] = [0, 1, 2, 3].map(corner);
    const center = mid(mid(a, c), mid(b, d));
    return [[a, mid(a, b), center, mid(a, d)], [mid(a, b), b, mid(b, c), center],
        [center, mid(b, c), c, mid(c, d)], [mid(a, d), center, mid(c, d), d]].map((quad) => quad.flat());
}

/** Pieces of the outline in the cell: { piece, share } with share = part of a full cell (1, 1/4, 1/16). */
function piecesIn(outline, cell, splits) {
    const piece = clipToConvex(outline, cell);
    if (piece.length < 6) return [];
    if (followsOutline(piece, outline)) return [{ piece, share: QUARTERS ** -(MAX_SPLITS - splits) }];
    return splits === 0 ? [] : quarters(cell).flatMap((quarter) => piecesIn(outline, quarter, splits - 1));
}

/**
 * Fields inside the outlines (flat point lists, e.g. all parts of a merged area).
 * options: { cellM, angleDeg, gapM, hedge (boolean), kinds ([[presetId, weight]], weights add up to 1), random, newId }.
 * Returns the field areas, all with one new groupId.
 */
export function fillWithFields(outlines, { cellM, angleDeg, gapM, hedge, kinds, random, newId }) {
    const size = Math.min(MAX_FIELD_SIZE_M, Math.max(MIN_FIELD_SIZE_M, cellM));
    const usable = outlines.filter((flat) => flat.length >= 6 && polygonArea(flat) > 0);
    if (usable.length === 0 || kinds.length === 0) return [];
    const groupId = newId();
    const cells = gridCells(boundsOf(usable), size, angleDeg, random);
    return usable.flatMap((outline) => {
        const smallest = MIN_FIELD_SHARE * Math.min(size * size, polygonArea(outline));
        return cells.flatMap((cell) => piecesIn(outline, cell, MAX_SPLITS))
            .filter(({ piece, share }) => polygonArea(piece) >= smallest * share)
            .map(({ piece }) => (gapM > 0 ? shrinkPolygon(piece, gapM / 2) : piece))
            .filter((piece) => polygonArea(piece) > 0)
            .map((piece) => ({
                ...areaElement({ newId }, piece, preset(weightedPick(random, kinds)), FIELD_ROUND, hedge ? { ...FIELD_HEDGE } : null),
                groupId,
            }));
    });
}

/** The kinds with weights that add up to 1 again, for a choice of some of FIELD_KINDS. */
export function chosenKinds(ids) {
    const chosen = FIELD_KINDS.filter(([id]) => ids.includes(id));
    const total = chosen.reduce((sum, [, weight]) => sum + weight, 0);
    return chosen.map(([id, weight]) => [id, weight / total]);
}
