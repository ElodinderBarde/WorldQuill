// Cliff path ("Klippe" mode of the rock brush): a drawn line that carries a straight cliff stamp of the library,
// repeated along the line and turned with every segment. The stamps "Klippe gerade" (ls-cliff-1 to -4) repeat without
// seam, so a drawn cliff looks like the placed cliff stamps; bends, ends and corners can be added as stamps.
// The element is a PATH with style.cliff = { assetId, widthM }: its points stay editable like every path.
// The high side lies left of the drawing direction (the top edge of the picture); reversing the points swaps it.
// Pure functions, meters.

import { ELEMENT_TYPE } from './mapDocument.js';
import { simplify } from './strokes.js';

/** Straight, seamless cliff stamps (library keys), the default first: 8 fields repeat least visibly. */
export const CLIFF_TILE_KEYS = Object.freeze(['system-ls-cliff-3', 'system-ls-cliff-4', 'system-ls-cliff-2', 'system-ls-cliff-1']);
export const DEFAULT_CLIFF_WIDTH_M = 4.5;
export const MIN_CLIFF_WIDTH_M = 0.5;
export const MAX_CLIFF_WIDTH_M = 100;
/** Rounding of the drawn line (Chaikin, see shapes.roundCorners): soft bends instead of corners. */
export const CLIFF_ROUND = 0.6;
/** Points of the drawn line closer than this share of the width to the simplified line are dropped. */
const SIMPLIFY_SHARE = 0.15;
/** At a bend a piece is longer by the gap it would leave at the outer edge; capped for sharp corners. */
const MAX_EXTENSION_SHARE = 1;
const MIN_POINTS = 4;
const ON_LINE_M = 1e-9;

/** Straight cliff stamps of the library in the order of CLIFF_TILE_KEYS. */
export function cliffTileAssets(assets) {
    const byKey = new Map(assets.map((asset) => [asset.key, asset]));
    return CLIFF_TILE_KEYS.map((key) => byKey.get(key)).filter(Boolean);
}

export const isCliffPath = (element) => element?.type === ELEMENT_TYPE.PATH && Boolean(element.style?.cliff);

/** New cliff path from the drawn points; null without cliff stamp or with a line shorter than two points. */
export function createCliffPath(id, drawnPoints, { assetId, widthM }) {
    if (assetId == null) return null;
    const points = simplify(drawnPoints, widthM * SIMPLIFY_SHARE);
    if (points.length < MIN_POINTS || segmentsOf(points, false).length === 0) return null;
    return {
        id,
        type: ELEMENT_TYPE.PATH,
        points,
        closed: false,
        round: CLIFF_ROUND,
        style: { color: '#6b4a2e', widthM, cliff: { assetId, widthM } },
    };
}

/** Same line, other direction: the high side changes sides. */
export function reversedPoints(points) {
    const reversed = [];
    for (let i = points.length - 2; i >= 0; i -= 2) reversed.push(points[i], points[i + 1]);
    return reversed;
}

function segmentsOf(points, closed) {
    const flat = closed ? [...points, points[0], points[1]] : points;
    const segments = [];
    for (let i = 2; i < flat.length; i += 2) {
        const [x0, y0, x1, y1] = [flat[i - 2], flat[i - 1], flat[i], flat[i + 1]];
        const length = Math.hypot(x1 - x0, y1 - y0);
        if (length > 0) segments.push({ x0, y0, length, angle: Math.atan2(y1 - y0, x1 - x0) });
    }
    return segments;
}

const turn = (from, to) => {
    const delta = Math.abs(to - from) % (2 * Math.PI);
    return delta > Math.PI ? 2 * Math.PI - delta : delta;
};

/**
 * Pieces of the picture along the line. Each piece is a straight part of one segment inside one repetition of the
 * picture: { x, y (start), angle, length, tileStart and tileShare (part of the picture width, 0..1), before and after
 * (extra length at a bend, so the outer edge has no gap) }. tileM: length of one repetition (width * aspect).
 */
export function cliffPieces(points, closed, widthM, tileM) {
    const segments = segmentsOf(points, closed);
    const count = segments.length;
    if (count === 0 || tileM <= 0) return [];
    const bend = (from, to) => Math.min(widthM * MAX_EXTENSION_SHARE, (widthM / 2) * Math.tan(turn(from.angle, to.angle) / 2));
    const closingBend = closed ? bend(segments[count - 1], segments[0]) : 0;
    const bendBefore = (index) => (index > 0 ? bend(segments[index - 1], segments[index]) : closingBend);
    const bendAfter = (index) => (index < count - 1 ? bend(segments[index], segments[index + 1]) : closingBend);
    const pieces = [];
    let along = 0;
    segments.forEach((segment, index) => {
        const [cos, sin] = [Math.cos(segment.angle), Math.sin(segment.angle)];
        let done = 0;
        while (segment.length - done > ON_LINE_M) {
            const inTile = (along + done) % tileM;
            const length = Math.min(tileM - inTile, segment.length - done);
            pieces.push({
                x: segment.x0 + cos * done,
                y: segment.y0 + sin * done,
                angle: segment.angle,
                length,
                tileStart: inTile / tileM,
                tileShare: length / tileM,
                before: done === 0 ? bendBefore(index) : 0,
                after: segment.length - done - length <= ON_LINE_M ? bendAfter(index) : 0,
            });
            done += length;
        }
        along += segment.length;
    });
    return pieces;
}
