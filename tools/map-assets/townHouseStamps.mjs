// Dwellings, row houses, large town houses and farms in the style "Standard", made from parameters.
// Front rule: the street side of every stamp is the BOTTOM edge of the picture (stairs and doors there). The
// settlement generator rotates a stamp so that its bottom edge faces the street, and mirrors it for variety.
// Because the generator mirrors and rotates, this module never makes mirror twins: annexes and wings stand on the
// right, side doors on the left. Every variant has a unique canonical parameter tuple and a unique file content.
//
// Key contract (the generator relies on it):
// - hd-house-<n>: detached dwellings, 6-14 m long side, CITY/VILLAGE/RUIN.
// - hd-row-<n>: row houses without margin left and right (they touch their neighbours), front at the bottom,
//   4-8 m wide, 8-14 m deep, CITY/VILLAGE.
// - hd-long-<n>: L, T, U, courtyard and other large town houses, 12-24 m.
// - hd-farm-<n>: barns, long houses and farmsteads, 10-24 m, VILLAGE/RUIN (barns also CITY).

import { createHash } from 'node:crypto';

import {
    circlePoints, chimney, EARTH, eaveMarks, fencePosts, INK, LEAF, Pen, PALETTE, rect, ridgeTicks, seedOf, stairs, STONE, trees, WOOD,
} from './handDrawnStamps.mjs';

/** Pixels per meter of the footprint. */
const PX = 16;
/** Paint strokes per area: the same look as the older stamps, which have fewer pixels per meter. */
const STROKE_DENSITY = 1.4 / (PX / 10) ** 2;
/** Wings narrower than this get no ridge ticks and eave dashes (they would only look like clutter). */
const DETAIL_MIN_PX = 4 * PX;
const MARGIN = { left: 8, top: 8, right: 13, bottom: 16 };
const HOUSE_SIZE = [6, 14];
const ROW_SIZE = [8, 14];
const LONG_SIZE = [12, 24];
const FARM_SIZE = [10, 24];
const COUNTS = { house: 80, row: 45, long: 45, farm: 30 };
const MAX_NEW_STAMPS = 300;
const SIZE_SPREAD = 0.15;
const COURT_WING_M = 5.5;
const METERS_PER_CELL = 2;

const ROOF_COLORS = {
    red: { ...PALETTE.red, label: 'rot' },
    brown: { ...PALETTE.brown, label: 'braun' },
    umber: { light: '#8f6f5c', dark: '#6e5242', paint: '#ab8b77', label: 'dunkelbraun' },
    slate: { ...PALETTE.slate, label: 'Schiefer' },
    charcoal: { light: '#7f7c84', dark: '#5f5c64', paint: '#9c99a1', label: 'dunkelgrau' },
    grey: { ...PALETTE.grey, label: 'grau' },
    ochre: { ...PALETTE.ochre, label: 'Stroh' },
    olive: { ...PALETTE.olive, label: 'oliv' },
    pink: { ...PALETTE.pink, label: 'rosa' },
    sage: { ...PALETTE.sage, label: 'salbei' },
};
/** Order of the colours when the variants are picked: the common roof colours come more often. */
const COLOR_CYCLE = ['brown', 'red', 'slate', 'umber', 'ochre', 'charcoal', 'red', 'brown', 'grey', 'umber', 'olive', 'slate', 'pink', 'sage'];
const ROOF_LABEL = { gable: 'Satteldach', hip: 'Walmdach', half: 'Krüppelwalmdach' };
const BUILDING_TYPES = ['CITY', 'VILLAGE', 'RUIN'];

// Small helpers

function blend(a, b, t) {
    const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
    return `#${[0, 1, 2].map((i) => Math.round(channel(a, i) * (1 - t) + channel(b, i) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** Deterministic random numbers for the choice of the variants (independent of the drawing seeds). */
function chooser(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function shuffled(list, random) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; --i) {
        const k = Math.floor(random() * (i + 1));
        [copy[i], copy[k]] = [copy[k], copy[i]];
    }
    return copy;
}

/** Every combination of the option lists: { a: [1, 2], b: ['x'] } -> [{ a: 1, b: 'x' }, { a: 2, b: 'x' }]. */
function combinations(options) {
    return Object.entries(options).reduce(
        (result, [name, values]) => result.flatMap((partial) => values.map((value) => ({ ...partial, [name]: value }))),
        [{}],
    );
}

/** SVG with an unshadowed ground (yards, courts) under the shadowed buildings. */
function sheet(pen, width, height, content, { ground = '', shadow = true } = {}) {
    const filter = shadow ? pen.shadowFilter() : null;
    const body = filter ? `<g filter="url(#${filter})">${content}</g>` : content;
    const defs = pen.defs.length > 0 ? `<defs>${pen.defs.join('')}</defs>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(width)} ${Math.round(height)}" width="${Math.round(width)}" height="${Math.round(height)}">${defs}${ground}${body}</svg>\n`;
}

// Roof parts (pixels)

/**
 * Roof of one rectangular wing. ridge 'x': the ridge runs left to right, 'y': top to bottom.
 * kind: gable (no hips), half (short hips), hip (full hips). Light comes from the top left.
 */
function roofWing(pen, x, y, w, h, colors, { ridge = w >= h ? 'x' : 'y', kind = 'gable', thatch = false } = {}) {
    const alongX = ridge === 'x';
    const span = alongX ? h : w;
    const length = alongX ? w : h;
    const hipShare = { gable: 0, half: 0.45, hip: 1 }[kind];
    const inset = Math.max(0, Math.min(length / 2 - 2, (span / 2) * hipShare));
    const outline = rect(x, y, w, h);
    const midLight = blend(colors.light, colors.dark, 0.3);
    const midDark = blend(colors.light, colors.dark, 0.7);
    let a;
    let b;
    let faces;
    let hips;
    if (alongX) {
        const my = y + h / 2;
        a = [x + inset, my];
        b = [x + w - inset, my];
        faces = [[[[x, y], [x + w, y], b, a], colors.light], [[[x, y + h], [x + w, y + h], b, a], colors.dark]];
        if (inset > 0) faces.push([[[x, y], a, [x, y + h]], midLight], [[[x + w, y], b, [x + w, y + h]], midDark]);
        hips = [[[x, y], a], [[x, y + h], a], [[x + w, y], b], [[x + w, y + h], b]];
    } else {
        const mx = x + w / 2;
        a = [mx, y + inset];
        b = [mx, y + h - inset];
        faces = [[[[x, y], [x, y + h], b, a], colors.light], [[[x + w, y], [x + w, y + h], b, a], colors.dark]];
        if (inset > 0) faces.push([[[x, y], a, [x + w, y]], midLight], [[[x, y + h], b, [x + w, y + h]], midDark]);
        hips = [[[x, y], a], [[x + w, y], a], [[x, y + h], b], [[x + w, y + h], b]];
    }
    const area = w * h;
    const slope = alongX ? Math.PI / 2 : 0;
    const parts = [pen.fillOnly(outline, colors.dark)];
    faces.forEach(([points, fill]) => parts.push(pen.fillOnly(points, fill)));
    const detailed = Math.min(w, h) >= DETAIL_MIN_PX;
    parts.push(pen.paint(outline, colors.paint, Math.max(2, Math.round((area / 260) * STROKE_DENSITY * (thatch ? 2.2 : 1))), { length: thatch ? 9 : 12, angle: slope, spread: 0.3, opacity: thatch ? 0.5 : 0.35 }));
    parts.push(pen.paint(outline, '#000', Math.round((area / 420) * STROKE_DENSITY), { length: 9, angle: slope + Math.PI / 2, opacity: 0.12 }));
    if (inset > 0) hips.forEach((hip) => parts.push(pen.line(hip, { width: 2.4, amount: 0.5 })));
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 4) {
        parts.push(pen.line([a, b], { width: 3, amount: 0.6 }));
        if (detailed) parts.push(ridgeTicks(pen, a, b));
    }
    const count = Math.max(1, Math.round(length / 30));
    const depth = span * 0.2;
    if (detailed && alongX) {
        parts.push(eaveMarks(pen, [x, y], [x + w, y], [0, 1], count, depth));
        parts.push(eaveMarks(pen, [x, y + h], [x + w, y + h], [0, -1], count, depth));
    } else if (detailed) {
        parts.push(eaveMarks(pen, [x, y], [x, y + h], [1, 0], count, depth));
        parts.push(eaveMarks(pen, [x + w, y], [x + w, y + h], [-1, 0], count, depth));
    }
    parts.push(pen.shape(outline, 'none', { amount: 1.1 }));
    return parts.join('');
}

/** Lean-to with one roof face; high: the side at the wall ('left', 'right', 'top', 'bottom'). */
function shedRoof(pen, x, y, w, h, colors, high) {
    const outline = rect(x, y, w, h);
    const across = high === 'left' || high === 'right' ? 0 : Math.PI / 2;
    const wall = {
        left: [[x, y], [x, y + h]], right: [[x + w, y], [x + w, y + h]], top: [[x, y], [x + w, y]], bottom: [[x, y + h], [x + w, y + h]],
    }[high];
    return pen.fillOnly(outline, blend(colors.light, colors.dark, 0.55))
        + pen.paint(outline, colors.paint, Math.max(2, Math.round(((w * h) / 200) * STROKE_DENSITY)), { length: 8, angle: across, spread: 0.2, opacity: 0.4 })
        + pen.line(wall, { width: 3, amount: 0.4 })
        + pen.shape(outline, 'none', { amount: 0.8 });
}

/** Dormer on the front face of a wing with ridge 'x': a small roof with a short hip towards the street. */
function dormer(pen, cx, eaveY, width, depth, colors) {
    return roofWing(pen, cx - width / 2, eaveY - depth - 2, width, depth, colors, { ridge: 'y', kind: 'half' });
}

function chimneyAt(pen, cx, cy) {
    return chimney(pen, cx - 4.5, cy - 4.5, 9);
}

function frontStairs(pen, cx, eaveY) {
    return stairs(pen, cx - 9, eaveY - 1, 18, 9, 3);
}

function haystack(pen, cx, cy, r) {
    const ring = circlePoints(cx, cy, r, 14);
    const swirl = [0.7, 0.42].map((share) => pen.line(circlePoints(cx, cy, r * share, 10, 0.3, Math.PI * 1.7), { width: 1.6, amount: 0.3, stroke: '#9a7a45' })).join('');
    return pen.shape(ring, PALETTE.ochre.light, { width: 2.4, amount: 0.6 }) + swirl;
}

function groundPatch(pen, points, fill, strokeColor, count) {
    return pen.fillOnly(points, fill)
        + pen.paint(points, strokeColor, count, { length: 10, angle: 0.4, spread: 1.4, opacity: 0.35 })
        + pen.line([...points, points[0]], { width: 1.6, amount: 0.8, stroke: blend(fill, '#000000', 0.35), opacity: 0.6 });
}

// Size of the stamp in the library: the longer picture side in meters, a little range around it.

function sizeRange(widthPx, heightPx, [min, max]) {
    const longer = Math.max(widthPx, heightPx) / PX;
    const low = Math.max(min, Math.round(longer * (1 - SIZE_SPREAD) * 2) / 2);
    const high = Math.min(max, Math.round(longer * (1 + SIZE_SPREAD) * 2) / 2);
    return high > low ? [low, high] : [Math.max(min, high - 1), Math.max(high, Math.min(max, low + 1))];
}

const cells = (widthPx, heightPx) => [Math.max(1, Math.round(widthPx / PX / METERS_PER_CELL)), Math.max(1, Math.round(heightPx / PX / METERS_PER_CELL))];

// Detached dwellings

function drawHouse(pen, p) {
    const colors = ROOF_COLORS[p.color];
    const thatch = p.color === 'ochre';
    const mainW = (p.ridge === 'x' ? p.length : p.length / p.ratio) * PX;
    const mainH = (p.ridge === 'x' ? p.length / p.ratio : p.length) * PX;
    const annexW = p.shape === 'annex' ? 2.6 * PX : 0;
    const wingW = p.shape === 'back' ? Math.min(mainW * 0.45, 4.5 * PX) : 0;
    const wingH = p.shape === 'back' ? mainH * 0.75 : 0;
    const x = MARGIN.left;
    const y = MARGIN.top + wingH;
    const width = x + mainW + annexW + MARGIN.right;
    const height = y + mainH + MARGIN.bottom;
    const parts = [];
    if (p.shape === 'annex') parts.push(shedRoof(pen, x + mainW - 2, y + mainH * 0.08, annexW + 2, mainH * 0.6, colors, 'left'));
    if (p.shape === 'back') parts.push(roofWing(pen, x + mainW - wingW, MARGIN.top, wingW, wingH + mainH * 0.5, colors, { ridge: 'y', kind: 'gable', thatch }));
    parts.push(roofWing(pen, x, y, mainW, mainH, colors, { ridge: p.ridge, kind: p.kind, thatch }));
    if (p.dormer && p.ridge === 'x') parts.push(dormer(pen, x + mainW * 0.62, y + mainH, 2 * PX, mainH * 0.34, colors));
    if (p.chimney === 'center') parts.push(chimneyAt(pen, x + mainW / 2, y + mainH * (p.ridge === 'x' ? 0.3 : 0.5)));
    if (p.chimney === 'side') parts.push(chimneyAt(pen, x + mainW * (p.ridge === 'x' ? 0.2 : 0.3), y + mainH * (p.ridge === 'x' ? 0.32 : 0.22)));
    parts.push(frontStairs(pen, x + mainW * (p.door === 'side' ? 0.25 : 0.5), y + mainH));
    return { body: sheet(pen, width, height, parts.join('')), width, height };
}

function houseName(p) {
    const shape = { rect: 'Wohnhaus', annex: 'Wohnhaus mit Anbau', back: 'Wohnhaus mit Flügel' }[p.shape];
    return `${shape}, ${ROOF_LABEL[p.kind]} ${ROOF_COLORS[p.color].label}`;
}

const HOUSE_OPTIONS = {
    shape: ['rect', 'annex', 'back'],
    length: [6, 7, 8, 9, 10.5],
    ratio: [1.35, 1.7, 2.05],
    ridge: ['x', 'y'],
    kind: ['gable', 'hip', 'half'],
    color: Object.keys(ROOF_COLORS),
    chimney: ['none', 'side', 'center'],
    door: ['mid', 'side'],
    dormer: [false, true],
};
const validHouse = (p) => !(p.shape === 'back' && p.ridge === 'y') && !(p.dormer && p.ridge === 'y');

// Row houses: the footprint fills the whole picture; no shadow, so neighbours touch without a gap.

function drawRow(pen, p) {
    const colors = ROOF_COLORS[p.color];
    const width = p.width * PX;
    const height = p.depth * PX;
    const parts = [`<rect x="0" y="0" width="${width}" height="${height}" fill="${colors.dark}"/>`];
    parts.push(roofWing(pen, 0, 0, width, height, colors, { ridge: p.ridge, kind: p.kind, thatch: p.color === 'ochre' }));
    if (p.extra === 'dormer') parts.push(dormer(pen, width / 2, height, Math.min(2 * PX, width * 0.42), height * 0.32, colors));
    if (p.extra === 'chimney') parts.push(chimneyAt(pen, p.ridge === 'x' ? 7 : width / 2, p.ridge === 'x' ? height / 2 - 6 : height * 0.25));
    if (p.extra === 'twin') parts.push(chimneyAt(pen, 7, height * 0.3), chimneyAt(pen, width - 7, height * 0.3));
    return { body: sheet(pen, width, height, parts.join(''), { shadow: false }), width, height };
}

const ROW_OPTIONS = {
    width: [4.5, 5.5, 6.5, 7.5],
    depth: [9, 11, 13],
    ridge: ['x', 'y'],
    kind: ['gable', 'half'],
    color: Object.keys(ROOF_COLORS),
    extra: ['none', 'dormer', 'chimney', 'twin'],
};
// Hips at the party walls make no sense; a dormer needs a front face (ridge 'x').
const validRow = (p) => !(p.ridge === 'x' && p.kind !== 'gable') && !(p.extra === 'dormer' && p.ridge === 'y') && !(p.extra === 'twin' && p.ridge === 'y');

// Large town houses

function drawLong(pen, p) {
    const colors = ROOF_COLORS[p.color];
    const thatch = p.color === 'ochre';
    const W = p.length * PX;
    const D = p.depth * PX;
    const wing = D * 0.95;
    const reach = W * p.reach;
    const roofOf = (x, y, w, h, ridge, kind = p.kind) => roofWing(pen, x, y, w, h, colors, { ridge, kind, thatch });
    const x = MARGIN.left;
    const parts = [];
    let width = x + W + MARGIN.right;
    let height;
    let ground = '';
    if (p.shape === 'L-back' || p.shape === 'T-back' || p.shape === 'U') {
        const y = MARGIN.top + reach;
        const wingXs = { 'L-back': [x + W - wing], 'T-back': [x + (W - wing) / 2], U: [x, x + W - wing] }[p.shape];
        wingXs.forEach((wx) => parts.push(roofOf(wx, MARGIN.top, wing, reach + D * 0.5, 'y', 'gable')));
        parts.push(roofOf(x, y, W, D, 'x'));
        parts.push(frontStairs(pen, x + W * 0.35, y + D));
        if (p.chimneys > 0) parts.push(chimneyAt(pen, x + W * 0.2, y + D * 0.3));
        if (p.chimneys > 1) parts.push(chimneyAt(pen, wingXs[0] + wing * 0.5, MARGIN.top + reach * 0.35));
        height = y + D + MARGIN.bottom;
    } else if (p.shape === 'L-front' || p.shape === 'T-front') {
        const y = MARGIN.top;
        const wx = p.shape === 'L-front' ? x + W - wing : x + (W - wing) / 2;
        parts.push(roofOf(x, y, W, D, 'x'));
        parts.push(roofOf(wx, y + D * 0.5, wing, reach + D * 0.5, 'y', p.kind === 'hip' ? 'half' : p.kind));
        parts.push(frontStairs(pen, x + (p.shape === 'L-front' ? W * 0.3 : W * 0.15), y + D));
        if (p.chimneys > 0) parts.push(chimneyAt(pen, x + W * 0.15, y + D * 0.3));
        if (p.chimneys > 1) parts.push(chimneyAt(pen, wx + wing * 0.5, y + D + reach * 0.4));
        height = y + D + reach + MARGIN.bottom;
    } else if (p.shape === 'court') {
        // Narrow wings around a square court of 5 to 8 m.
        const d = COURT_WING_M * PX;
        const H = W;
        const y = MARGIN.top;
        ground = groundPatch(pen, rect(x + 4, y + 4, W - 8, H - 8), STONE.light, STONE.dark, 14);
        parts.push(roofOf(x, y + d * 0.5, d, H - d, 'y', 'gable'));
        parts.push(roofOf(x + W - d, y + d * 0.5, d, H - d, 'y', 'gable'));
        parts.push(roofOf(x, y, W, d, 'x'));
        parts.push(roofOf(x, y + H - d, W, d, 'x'));
        // Gate: a passage through the front wing.
        const gx = x + W / 2 - 1.6 * PX;
        parts.push(pen.shape(rect(gx, y + H - d - 1, 3.2 * PX, d + 2), STONE.light, { width: 2.6, amount: 0.4 }));
        if (p.chimneys > 0) parts.push(chimneyAt(pen, x + W * 0.25, y + d * 0.3));
        if (p.chimneys > 1) parts.push(chimneyAt(pen, x + W - d * 0.5, y + H * 0.5));
        const centerX = x + W / 2;
        const centerY = y + H / 2;
        const extra = p.reach > 0.5 ? trees(pen, [[centerX, centerY, (W - 2 * d) * 0.3]])
            : pen.shape(circlePoints(centerX, centerY, 1.2 * PX, 14), STONE.mid, { width: 2.4, amount: 0.3 })
                + `<circle cx="${centerX}" cy="${centerY}" r="${0.7 * PX}" fill="#3d6d93" stroke="${INK}" stroke-width="1.6"/>`;
        parts.push(extra);
        height = y + H + MARGIN.bottom;
    } else if (p.shape === 'double') {
        const y = MARGIN.top;
        parts.push(roofOf(x, y, W, D * 0.62, 'x'));
        parts.push(roofOf(x, y + D * 0.58, W, D * 0.62, 'x'));
        parts.push(pen.line([[x + 3, y + D * 0.6], [x + W - 3, y + D * 0.6]], { width: 3.4, amount: 0.5 }));
        parts.push(frontStairs(pen, x + W * 0.5, y + D * 1.2));
        if (p.chimneys > 0) parts.push(chimneyAt(pen, x + W * 0.25, y + D * 0.22));
        if (p.chimneys > 1) parts.push(chimneyAt(pen, x + W * 0.7, y + D * 0.9));
        height = y + D * 1.2 + MARGIN.bottom;
    } else {
        // tower: house with a square tower at the front left corner.
        const t = Math.min(D * 0.75, 5 * PX);
        const y = MARGIN.top;
        parts.push(roofOf(x + t * 0.4, y, W - t * 0.4, D, 'x'));
        parts.push(roofWing(pen, x, y + D - t * 0.6, t, t, ROOF_COLORS[p.color === 'slate' ? 'charcoal' : 'slate'], { ridge: 'x', kind: 'hip' }));
        parts.push(frontStairs(pen, x + W * 0.6, y + D));
        if (p.chimneys > 0) parts.push(chimneyAt(pen, x + W * 0.75, y + D * 0.3));
        width = x + W + MARGIN.right;
        height = y + D + t * 0.4 + MARGIN.bottom;
    }
    return { body: sheet(pen, width, height, parts.join(''), { ground }), width, height };
}

function longName(p) {
    const shape = {
        'L-back': 'Stadthaus L-Form', 'L-front': 'Stadthaus mit Seitengiebel', 'T-back': 'Stadthaus T-Form', 'T-front': 'Stadthaus mit Zwerchgiebel',
        U: 'Stadthaus U-Form', court: 'Hofhaus mit Innenhof', double: 'Doppelgiebelhaus', tower: 'Stadthaus mit Turm',
    }[p.shape];
    return `${shape}, ${ROOF_LABEL[p.kind]} ${ROOF_COLORS[p.color].label}`;
}

const LONG_OPTIONS = {
    shape: ['L-back', 'L-front', 'T-back', 'T-front', 'U', 'court', 'double', 'tower'],
    length: [12, 14, 16, 19],
    depth: [6, 7.5],
    reach: [0.4, 0.6],
    kind: ['gable', 'hip', 'half'],
    color: Object.keys(ROOF_COLORS),
    chimneys: [0, 1, 2],
};
const validLong = (p) => !(p.shape === 'court' && p.length < 16) && !(p.shape === 'tower' && p.chimneys > 1);

// Farms

function drawFarm(pen, p) {
    const colors = ROOF_COLORS[p.color];
    const thatch = p.color === 'ochre';
    const x = MARGIN.left;
    const y = MARGIN.top;
    const parts = [];
    let ground = '';
    let width;
    let height;
    if (p.shape === 'barn' || p.shape === 'longhouse') {
        const W = p.length * PX;
        const D = (p.shape === 'barn' ? p.length * 0.48 : p.length * 0.33) * PX;
        const shed = p.extra === 'shed' ? 2.8 * PX : 0;
        if (shed > 0) parts.push(shedRoof(pen, x + W * 0.1, y, W * 0.8, shed + 2, colors, 'bottom'));
        parts.push(roofWing(pen, x, y + shed, W, D, colors, { ridge: 'x', kind: p.kind, thatch }));
        if (p.shape === 'barn') {
            [0.33, 0.66].forEach((t) => parts.push(pen.shape(rect(x + W * t - 5, y + shed + D / 2 - 5, 10, 10), STONE.top, { width: 2, amount: 0.3 })));
            parts.push(pen.shape(rect(x + W * 0.4, y + shed + D - 3, W * 0.2, 7), WOOD.mid, { width: 2.4, amount: 0.3 }));
        } else {
            parts.push(chimneyAt(pen, x + W * 0.5, y + shed + D * 0.5));
            parts.push(frontStairs(pen, x + W * 0.3, y + shed + D));
        }
        if (p.extra === 'hay') parts.push(haystack(pen, x + W + 1.2 * PX, y + shed + D * 0.55, 1.1 * PX));
        width = x + W + (p.extra === 'hay' ? 2.6 * PX : 0) + MARGIN.right;
        height = y + shed + D + MARGIN.bottom;
    } else if (p.shape === 'yard-L' || p.shape === 'yard-U') {
        const W = p.length * PX;
        const house = 6.5 * PX;
        const barnW = 7.5 * PX;
        const U = p.shape === 'yard-U';
        const backWing = 5 * PX;
        const H = p.length * (U ? 1 : 0.85) * PX;
        width = x + W + MARGIN.right;
        height = y + H + MARGIN.bottom;
        ground = groundPatch(pen, rect(x + 6, y + 6, W - 12, H - 12), EARTH.light, EARTH.mid, 30);
        parts.push(roofWing(pen, x + W - barnW, y, barnW, H, colors, { ridge: 'y', kind: p.kind, thatch }));
        if (U) parts.push(roofWing(pen, x, y, W - barnW + 2, backWing, colors, { ridge: 'x', kind: 'gable', thatch }));
        parts.push(roofWing(pen, x, y + H - house, W * 0.55, house, ROOF_COLORS[p.extra === 'mixed' ? 'red' : p.color], { ridge: 'x', kind: p.kind === 'gable' ? 'half' : p.kind, thatch }));
        parts.push(chimneyAt(pen, x + W * 0.15, y + H - house * 0.7));
        parts.push(frontStairs(pen, x + W * 0.35, y + H));
        const fenceTop = U ? y + backWing + 6 : y + 8;
        parts.push(fencePosts(pen, [[x + 6, y + H - house - 4], [x + 6, fenceTop]], 14));
        if (p.shape === 'yard-L') parts.push(fencePosts(pen, [[x + 6, fenceTop], [x + W - barnW - 6, fenceTop]], 14));
        // Hay and tree stand apart inside the free yard (between the wings).
        const yard = { left: x, right: x + W - barnW, top: U ? y + backWing : y, bottom: y + H - house };
        const inYard = (u, v) => [yard.left + (yard.right - yard.left) * u, yard.top + (yard.bottom - yard.top) * v];
        const [hayX, hayY] = inYard(0.25, 0.32);
        parts.push(haystack(pen, hayX, hayY, 1.2 * PX));
        if (p.extra === 'tree') {
            const [treeX, treeY] = inYard(0.68, 0.62);
            parts.push(trees(pen, [[treeX, treeY, 1.6 * PX]]));
        }
    } else {
        // paddock: barn with a fenced meadow on the right.
        const W = p.length * 0.55 * PX;
        const D = p.length * 0.42 * PX;
        const meadow = p.length * 0.45 * PX;
        width = x + W + meadow + MARGIN.right;
        height = y + D + MARGIN.bottom;
        const field = rect(x + W + 4, y + 4, meadow - 8, D - 8);
        ground = groundPatch(pen, field, '#9db36f', LEAF.dark, 18);
        parts.push(roofWing(pen, x, y, W, D, colors, { ridge: 'x', kind: p.kind, thatch }));
        parts.push(fencePosts(pen, field, 13));
        parts.push(haystack(pen, x + W + meadow * 0.5, y + D * 0.5, 1.1 * PX));
        if (p.extra === 'tree') parts.push(trees(pen, [[x + W + meadow * 0.75, y + D * 0.3, 1.6 * PX]]));
    }
    return { body: sheet(pen, width, height, parts.join(''), { ground }), width, height };
}

function farmName(p) {
    const shape = {
        barn: 'Scheune', longhouse: 'Langhaus', 'yard-L': 'Hofgut L-Form', 'yard-U': 'Hofgut U-Form', paddock: 'Scheune mit Koppel',
    }[p.shape];
    return `${shape}, ${ROOF_LABEL[p.kind]} ${ROOF_COLORS[p.color].label}`;
}

const FARM_OPTIONS = {
    shape: ['barn', 'longhouse', 'yard-L', 'yard-U', 'paddock'],
    length: [12, 15, 18, 22],
    kind: ['gable', 'hip', 'half'],
    color: ['brown', 'umber', 'ochre', 'charcoal', 'grey', 'red', 'slate', 'olive'],
    extra: ['none', 'shed', 'hay', 'tree', 'mixed'],
};
const FARM_EXTRAS = { barn: ['none', 'shed', 'hay'], longhouse: ['none', 'shed', 'hay'], 'yard-L': ['none', 'tree', 'mixed'], 'yard-U': ['none', 'tree', 'mixed'], paddock: ['none', 'tree'] };
const validFarm = (p) => FARM_EXTRAS[p.shape].includes(p.extra) && !(p.shape === 'longhouse' && p.length < 15)
    && !(p.extra === 'mixed' && p.color === 'red') && !(p.shape.startsWith('yard') && p.length < 15) && !(p.shape === 'yard-U' && p.length < 18);

// Choice of the variants

/**
 * Picks count variants: colours in the weighted cycle, inside one colour the shapes in turn. major(p): the
 * parameters that make a variant visibly different; two picks never share it.
 */
function pickVariants(options, valid, count, major, seed) {
    const random = chooser(seed);
    const byColor = new Map();
    shuffled(combinations(options).filter(valid), random).forEach((p) => {
        if (!byColor.has(p.color)) byColor.set(p.color, new Map());
        const byShape = byColor.get(p.color);
        const shape = p.shape ?? p.ridge;
        if (!byShape.has(shape)) byShape.set(shape, []);
        byShape.get(shape).push(p);
    });
    const shapeTurn = new Map();
    const majors = new Set();
    const picked = [];
    let stalled = 0;
    for (let i = 0; picked.length < count && stalled < COLOR_CYCLE.length * 4; ++i) {
        const color = COLOR_CYCLE[i % COLOR_CYCLE.length];
        const byShape = byColor.get(color);
        if (!byShape) {
            ++stalled;
            continue;
        }
        const shapes = [...byShape.keys()];
        const turn = shapeTurn.get(color) ?? 0;
        shapeTurn.set(color, turn + 1);
        const list = byShape.get(shapes[turn % shapes.length]);
        const index = list.findIndex((p) => !majors.has(major(p)));
        if (index < 0) {
            ++stalled;
            continue;
        }
        stalled = 0;
        const [p] = list.splice(index, 1);
        majors.add(major(p));
        picked.push(p);
    }
    return picked;
}

const KINDS = [
    {
        prefix: 'hd-house', options: HOUSE_OPTIONS, valid: validHouse, draw: drawHouse, name: houseName, size: HOUSE_SIZE,
        mapTypes: () => BUILDING_TYPES, major: (p) => [p.shape, p.ridge, p.kind, p.color, p.ratio].join('|'), seed: 101,
    },
    {
        prefix: 'hd-row', options: ROW_OPTIONS, valid: validRow, draw: drawRow, name: (p) => `Reihenhaus, ${ROOF_LABEL[p.kind]} ${ROOF_COLORS[p.color].label}`,
        size: ROW_SIZE, mapTypes: () => ['CITY', 'VILLAGE'], major: (p) => [p.ridge, p.kind, p.color, p.width, p.extra].join('|'), seed: 202,
    },
    {
        prefix: 'hd-long', options: LONG_OPTIONS, valid: validLong, draw: drawLong, name: longName, size: LONG_SIZE,
        mapTypes: () => BUILDING_TYPES, major: (p) => [p.shape, p.kind, p.color].join('|'), seed: 303,
    },
    {
        prefix: 'hd-farm', options: FARM_OPTIONS, valid: validFarm, draw: drawFarm, name: farmName, size: FARM_SIZE,
        mapTypes: (p) => (p.shape === 'barn' ? BUILDING_TYPES : ['VILLAGE', 'RUIN']), major: (p) => [p.shape, p.kind, p.color].join('|'), seed: 404,
    },
];

function buildStamps() {
    const tuples = new Set();
    const hashes = new Set();
    const names = new Map();
    const stamps = [];
    KINDS.forEach((kind) => {
        const count = COUNTS[kind.prefix.slice(3)];
        pickVariants(kind.options, kind.valid, count, kind.major, kind.seed).forEach((p) => {
            const tuple = `${kind.prefix}:${JSON.stringify(p)}`;
            if (tuples.has(tuple)) return;
            const key = `${kind.prefix}-${stamps.filter((stamp) => stamp.key.startsWith(`${kind.prefix}-`)).length + 1}`;
            const { body, width, height } = kind.draw(new Pen(key, seedOf(key)), p);
            const hash = createHash('sha1').update(body.replaceAll(key, '')).digest('hex');
            if (hashes.has(hash)) return;
            tuples.add(tuple);
            hashes.add(hash);
            const base = kind.name(p);
            const number = (names.get(base) ?? 0) + 1;
            names.set(base, number);
            stamps.push({
                key, name: `${base} ${number}`, section: 'BUILDING', mapTypes: kind.mapTypes(p),
                size: sizeRange(width, height, kind.size), cells: cells(width, height), flag: null, body,
            });
        });
    });
    if (stamps.length > MAX_NEW_STAMPS) throw new Error(`Zu viele neue Stempel: ${stamps.length} > ${MAX_NEW_STAMPS}`);
    return stamps;
}

export const townHouseStamps = buildStamps();

// Building blocks for other stamp modules (shopTypeStamps.mjs). Exporting them changes no output file.
export { PX, ROOF_COLORS, blend, sheet, roofWing, shedRoof, chimneyAt, frontStairs, haystack, groundPatch, sizeRange, cells };
