// Shapes of the brush and area tools, rounded corners, and merging of drawn elements. Pure functions, meters.

import { ELEMENT_TYPE, isBlendStroke } from './mapDocument.js';
import { translate } from './strokes.js';

export const DRAW_SHAPE = Object.freeze({
    FREE: 'FREE', LINE: 'LINE', RECT: 'RECT', ELLIPSE: 'ELLIPSE', STAR: 'STAR', POLYGON: 'POLYGON',
});

export const DRAW_SHAPES = [
    { id: DRAW_SHAPE.FREE, label: 'Frei' },
    { id: DRAW_SHAPE.LINE, label: 'Linie' },
    { id: DRAW_SHAPE.RECT, label: 'Rechteck' },
    { id: DRAW_SHAPE.ELLIPSE, label: 'Ellipse' },
    { id: DRAW_SHAPE.STAR, label: 'Stern' },
    { id: DRAW_SHAPE.POLYGON, label: 'Sechseck' },
];

const ELLIPSE_SEGMENTS = 48;
const STAR_POINTS = 5;
const STAR_INNER_RATIO = 0.45;
const POLYGON_CORNERS = 6;
/** Corner cutting: share of each edge that one pass cuts at full rounding (Chaikin uses up to 1/4). */
const MAX_CUT = 0.25;
const ROUND_PASSES = 3;

/**
 * Outline of a shape dragged from start to end. LINE: the two points. RECT, ELLIPSE, STAR, POLYGON fill the box
 * from start to end; square makes the box a square (Shift). Returns { points, closed }.
 */
export function shapeOutline(shape, start, end, square = false) {
    if (shape === DRAW_SHAPE.LINE) return { points: [start.x, start.y, end.x, end.y], closed: false };
    const box = shapeBox(start, end, square);
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const rx = box.width / 2;
    const ry = box.height / 2;
    const ring = (count, radiusAt, offset) => Array.from({ length: count }, (_, i) => {
        const angle = offset + (2 * Math.PI * i) / count;
        const radius = radiusAt(i);
        return [cx + rx * radius * Math.cos(angle), cy + ry * radius * Math.sin(angle)];
    }).flat();
    switch (shape) {
        case DRAW_SHAPE.RECT:
            return { points: [box.x, box.y, box.x + box.width, box.y, box.x + box.width, box.y + box.height, box.x, box.y + box.height], closed: true };
        case DRAW_SHAPE.ELLIPSE:
            return { points: ring(ELLIPSE_SEGMENTS, () => 1, 0), closed: true };
        case DRAW_SHAPE.STAR:
            return { points: ring(STAR_POINTS * 2, (i) => (i % 2 === 0 ? 1 : STAR_INNER_RATIO), -Math.PI / 2), closed: true };
        case DRAW_SHAPE.POLYGON:
            return { points: ring(POLYGON_CORNERS, () => 1, -Math.PI / 2), closed: true };
        default:
            return { points: [start.x, start.y], closed: false };
    }
}

function shapeBox(start, end, square) {
    let width = end.x - start.x;
    let height = end.y - start.y;
    if (square) {
        const side = Math.max(Math.abs(width), Math.abs(height));
        width = Math.sign(width || 1) * side;
        height = Math.sign(height || 1) * side;
    }
    return { x: Math.min(start.x, start.x + width), y: Math.min(start.y, start.y + height), width: Math.abs(width), height: Math.abs(height) };
}

/** Closed outline as an open polyline that ends on its first point (brush tips follow the whole ring). */
export const closeRing = (flat) => (flat.length >= 4 ? [...flat, flat[0], flat[1]] : [...flat]);

/**
 * Rounds the corners of a line (Chaikin corner cutting). amount 0: unchanged; 1: strongly rounded.
 * Straight edges stay straight in the middle; only the corners become arcs. An open line keeps its end points.
 */
export function roundCorners(flat, closed, amount) {
    const count = flat.length / 2;
    if (!amount || amount <= 0 || count < 3) return flat;
    const cut = Math.min(1, amount) * MAX_CUT;
    let points = Array.from({ length: count }, (_, i) => [flat[2 * i], flat[2 * i + 1]]);
    for (let pass = 0; pass < ROUND_PASSES; ++pass) {
        const next = [];
        const edges = closed ? points.length : points.length - 1;
        if (!closed) next.push(points[0]);
        for (let i = 0; i < edges; ++i) {
            const [ax, ay] = points[i];
            const [bx, by] = points[(i + 1) % points.length];
            const first = !closed && i === 0;
            const last = !closed && i === edges - 1;
            if (!first) next.push([ax + (bx - ax) * cut, ay + (by - ay) * cut]);
            if (!last) next.push([ax + (bx - ax) * (1 - cut), ay + (by - ay) * (1 - cut)]);
        }
        if (!closed) next.push(points.at(-1));
        points = next;
    }
    return points.flat();
}

/** All point lists of a drawn element: the main line plus the parts of merged elements. */
export const elementParts = (element) => [element.points, ...(element.parts ?? [])];

/** Twice the signed area: positive for one turning direction, negative for the other. */
function signedArea(flat) {
    let sum = 0;
    for (let i = 0; i < flat.length; i += 2) {
        const j = (i + 2) % flat.length;
        sum += flat[i] * flat[j + 1] - flat[j] * flat[i + 1];
    }
    return sum;
}

function reversed(flat) {
    const result = [];
    for (let i = flat.length - 2; i >= 0; i -= 2) result.push(flat[i], flat[i + 1]);
    return result;
}

/** Same turning direction for every ring: with the nonzero fill rule, overlaps of the rings fill only once. */
export const sameDirection = (flat) => (signedArea(flat) < 0 ? reversed(flat) : flat);

/** True when the elements can become one: at least two, all areas or all brush strokes. */
export function canMerge(elements) {
    if (elements.length < 2) return false;
    const type = elements[0].type;
    if (type !== ELEMENT_TYPE.AREA && type !== ELEMENT_TYPE.STROKE) return false;
    // A cave has no fill; its rings are passages, not a union of areas.
    if (elements.some((element) => element.cave)) return false;
    // Blend strokes only with blend strokes: the merged element takes the brush of the first one.
    return elements.every((element) => element.type === type && isBlendStroke(element) === isBlendStroke(elements[0]));
}

/**
 * One element from several areas or strokes. The first element gives id, fill, brush and rounding; the others give
 * only their lines. Areas: all rings turn the same way, so the fill covers the union of the areas.
 */
export function mergeElements(elements) {
    if (!canMerge(elements)) throw new Error('Nur mehrere Flächen oder mehrere Pinselstriche lassen sich verschmelzen.');
    const [first] = elements;
    const lines = elements.flatMap(elementParts);
    const prepared = first.type === ELEMENT_TYPE.AREA ? lines.map(sameDirection) : lines;
    const [points, ...parts] = prepared;
    return { ...first, points, parts };
}

/** Moves every line of an element (main line and merged parts). */
export function translateParts(element, dx, dy) {
    const moved = { ...element, points: translate(element.points, dx, dy) };
    if (element.parts) moved.parts = element.parts.map((part) => translate(part, dx, dy));
    return moved;
}
