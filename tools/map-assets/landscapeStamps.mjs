// Landscape stamps of the style "Standard": cliffs, rocks, outdoor decorations, hedges, walls, wall corner towers,
// trees and forest patches. Same hand-inked look as handDrawnStamps.mjs; all randomness is seeded by the key.
//
// Key contract (the editor and the generator rely on it; the backend adds the prefix "system-"):
// - ls-cliff-<n>: cliff pieces (TERRAIN). ls-rock-<n>: rocks and rock groups. ls-deco-<n>: other outdoor decorations.
// - ls-hedge-<type>-<piece>, ls-wall-<type>-<piece>: chainable pieces. ls-corner-<n>: corner towers of the town wall.
// - ls-tree-<type>-<n>: single trees. ls-forest-<n>: forest patches. The stamp brush scatters ls-tree-* and ls-rock-*
//   with a random rotation, so these pictures have no direction (only the soft shadow of the filter).
//
// Scale of the chainable pieces: 1 grid cell = CELL_PX = 32 px. The picture of a piece is a whole number of cells and
// its footprint equals the picture, so a piece placed in its default size has the scale of all other pieces.
//
// Hedges and walls (all types): the band is 2 cells thick and lies in the middle of the picture (centre line 1 cell
// from the outer edge). Straight pieces are 2, 4 and 8 cells long. The outer side (field side, parapet of the town
// wall, high side) is the TOP edge of the picture. The ends at the picture border are open and connect seamlessly.
// - corner: 4 x 4 cells, arms open to the right and to the bottom, the outer corner is top left.
// - tee: 4 x 4 cells, bar along the top (open left and right), stem open to the bottom (middle 2 cells).
// - end: 2 x 2 cells, open on the left, closed on the right. gate: 4 x 2 cells, opening of 1.5 cells in the middle.
// - ls-corner-<n>: 5 x 5 cells, wall centre line 2 cells from the top and left edges, arms open to the right and to
//   the bottom; it replaces a town wall corner (the arms end 3 cells after the wall centre, as at the corner piece).
//
// Cliffs: the high side is always on top of the band. Every piece starts at the LEFT picture border with a horizontal
// cliff edge; the face is FACE px wide. Straight pieces and S-curves are 3 cells high with the cliff edge 26 px below
// the top border, so they also snap to the grid. Curves end with a perpendicular open cut inside the picture; the next
// piece is rotated by the curve angle. "Vorsprung" turns away from the high side, "Bucht" turns towards it.

import { circlePoints, EARTH, INK, INK_WIDTH, LEAF, Pen, PALETTE, pts, r1, rect, roof, seedOf, STONE, WOOD } from './handDrawnStamps.mjs';

const CELL_PX = 32;
/** Default cell size of the editor; used only for the size range in meters. */
const CELL_M = 1.5;
/** Hidden extension behind an open end: the shadow and the ink run on, the picture border cuts them. */
const EXT = 16;
/** Length over which the wobble of an edge fades out towards an open end (both pieces meet at the nominal line). */
const TAPER = 18;
const MAX_STAMPS = 200;
const OUTDOOR = ['CITY', 'VILLAGE', 'RUIN', 'BATTLEMAP'];
const ROCK = { base: '#b4b2aa', light: '#dcdad2', dark: '#8d8b84', line: '#4a4743', moss: '#7d9a4c' };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const deg = (degrees) => (degrees * Math.PI) / 180;
const pathD = (points, closed = false) => `M${points.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L')}${closed ? ' Z' : ''}`;
const inkLine = (points, { width = INK_WIDTH, stroke = INK, opacity = 1 } = {}) =>
    `<path d="${pathD(points)}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;
const fillPath = (points, fill, opacity = 1) => `<path d="${pathD(points, true)}" fill="${fill}"${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;
const circle = (cx, cy, r, fill, { stroke = INK, width = 0, opacity = 1 } = {}) =>
    `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${fill}"${width > 0 ? ` stroke="${stroke}" stroke-width="${width}"` : ''}${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;
const rotated = (points, cx, cy, angle) => points.map(([x, y]) => [
    cx + (x - cx) * Math.cos(angle) - (y - cy) * Math.sin(angle), cy + (x - cx) * Math.sin(angle) + (y - cy) * Math.cos(angle)]);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Smooth random curve: values at knots, cosine interpolation between them. */
function noise(pen, length, spacing, amp) {
    const count = Math.max(2, Math.ceil(length / spacing) + 2);
    const knots = Array.from({ length: count }, () => pen.jitter(amp));
    return (s) => {
        const u = clamp(s / spacing, 0, count - 1.001);
        const i = Math.floor(u);
        const k = (1 - Math.cos(Math.PI * (u - i))) / 2;
        return knots[i] * (1 - k) + knots[i + 1] * k;
    };
}

function clipped(pen, polygons, content) {
    const id = pen.id('k');
    pen.defs.push(`<clipPath id="${id}">${polygons.map((polygon) => `<path d="${pathD(polygon, true)}"/>`).join('')}</clipPath>`);
    return `<g clip-path="url(#${id})">${content}</g>`;
}

/** Whole SVG file. clip: optional polygon outside the shadow filter (cuts open ends that are not at the border). */
function frame(pen, width, height, content, { shadow = true, clip = null } = {}) {
    const filter = shadow ? pen.shadowFilter() : null;
    const shaded = filter ? `<g filter="url(#${filter})">${content}</g>` : content;
    const body = clip ? clipped(pen, [clip], shaded) : shaded;
    const defs = pen.defs.length > 0 ? `<defs>${pen.defs.join('')}</defs>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${defs}${body}</svg>\n`;
}

/** Scalloped outline around a centre: bumps bulge outward. */
function blobD(pen, cx, cy, r, bumps, { bulge = 1.32, vary = 0.1 } = {}) {
    const start = pen.random() * Math.PI;
    const points = Array.from({ length: bumps }, (_, i) => {
        const a = start + (i / bumps) * Math.PI * 2;
        const d = r * 0.86 * (1 + pen.jitter(vary));
        return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
    });
    let d = `M${r1(points[0][0])} ${r1(points[0][1])}`;
    points.forEach((p, i) => {
        const q = points[(i + 1) % bumps];
        const out = bulge + pen.jitter(0.1);
        d += ` Q${r1(cx + ((p[0] + q[0]) / 2 - cx) * out)} ${r1(cy + ((p[1] + q[1]) / 2 - cy) * out)} ${r1(q[0])} ${r1(q[1])}`;
    });
    return `${d} Z`;
}

/** Star outline (conifers, spiky tufts). */
function star(pen, cx, cy, r, inner, count, rotate = pen.random() * Math.PI) {
    return Array.from({ length: count * 2 }, (_, i) => {
        const a = rotate + (i * Math.PI) / count + pen.jitter(0.05);
        const d = i % 2 === 0 ? r * (1 + pen.jitter(0.07)) : r * inner * (1 + pen.jitter(0.05));
        return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
    });
}

function leafTicks(pen, cx, cy, r, count, color, size = r * 0.13) {
    return Array.from({ length: count }, () => {
        const a = pen.random() * Math.PI * 2;
        const d = Math.sqrt(pen.random()) * r * 0.78;
        const x = cx + Math.cos(a) * d;
        const y = cy + Math.sin(a) * d;
        const s = size * pen.between(0.7, 1.2);
        return `M${r1(x - s)} ${r1(y - s * 0.6)} L${r1(x)} ${r1(y)} L${r1(x + s)} ${r1(y - s * 0.6)}`;
    }).join(' ');
}
const tickPath = (d, color, width = 1.6) => (d ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>` : '');

// Rocks

/** Boulder: ink outline, darker lower body, light top facet, a few facet lines and a crack. */
function boulder(pen, cx, cy, r, { stretch = 1, corners = 8, angle = pen.random() * Math.PI, moss = false, flat = false, round = false } = {}) {
    const local = Array.from({ length: corners }, (_, i) => {
        const a = (i / corners) * Math.PI * 2 + pen.jitter(round ? 0.08 : 0.22);
        const d = r * (round ? pen.between(0.92, 1.03) : pen.between(0.8, 1.04));
        return [cx + Math.cos(a) * d * stretch, cy + Math.sin(a) * d];
    });
    const outline = rotated(local, cx, cy, angle);
    const lift = flat ? 0.08 : 0.15;
    const topScale = flat ? 0.72 : 0.55;
    const top = outline.map(([x, y]) => [cx - r * lift + (x - cx) * topScale, cy - r * lift + (y - cy) * topScale]);
    const body = outline.map(([x, y]) => [cx - r * 0.07 + (x - cx) * 0.88, cy - r * 0.07 + (y - cy) * 0.88]);
    const width = Math.max(1.6, Math.min(INK_WIDTH, r * 0.13));
    const facets = [1, 3, 5, 6].filter((i) => i < corners && pen.random() > 0.35)
        .map((i) => inkLine([top[i], lerp(top[i], outline[i], 0.85)], { width: width * 0.45, stroke: ROCK.line, opacity: 0.75 })).join('');
    const mossy = moss ? Array.from({ length: 3 }, () => {
        const a = pen.random() * Math.PI * 2;
        const d = r * pen.between(0.1, 0.5);
        const mx = cx + Math.cos(a) * d;
        const my = cy + Math.sin(a) * d;
        const mr = r * pen.between(0.22, 0.36);
        return `<path d="${blobD(pen, mx, my, mr, 6, { bulge: 1.3 })}" fill="${ROCK.moss}" opacity="0.9"/>`
            + Array.from({ length: 4 }, () => circle(mx + pen.jitter(mr * 0.7), my + pen.jitter(mr * 0.7), r * 0.04 + 0.6, '#5f7d38')).join('');
    }).join('') : '';
    return fillPath(outline, ROCK.dark)
        + pen.fillOnly(body, ROCK.base)
        + pen.fillOnly(top, ROCK.light)
        + facets
        + pen.shape(outline, 'none', { width, amount: Math.min(0.6, r * 0.04) })
        + (r > 6 && !flat ? pen.line(top.slice(1, 4 + (corners > 8 ? 1 : 0)), { width: width * 0.55, amount: 0.3, stroke: ROCK.line, opacity: 0.8 }) : '')
        + (flat ? [0.3, 0.55, 0.8].map((t) => pen.line([lerp(top[0], top[Math.floor(corners / 2)], t), lerp(top[1], top[Math.floor(corners / 2) + 1], t)], { width: width * 0.4, amount: 0.4, stroke: ROCK.line, opacity: 0.6 })).join('') : '')
        + mossy;
}

// Cliffs

const FACE = 44;
const CLIFF_TOP = 26;
const CLIFF = { face: '#8b6847', light: '#b28f67', dark: '#5e432d', hatch: '#3e2b1d', grass: '#5d8442' };
const CLIFF_CLIP_HIGH = 30;
const CLIFF_CLIP_LOW = 30;

/** Centre path from segments { line } or { radius, turn } (turn > 0: towards the high side, which is left of travel). */
function tracePath(segments, step = 2) {
    const samples = [{ x: 0, y: 0, h: 0, s: 0 }];
    let { x, y, h, s } = samples[0];
    segments.forEach((segment) => {
        const straight = segment.radius === undefined;
        const length = straight ? segment.line : Math.abs(segment.turn) * segment.radius;
        const curvature = straight ? 0 : -Math.sign(segment.turn) / segment.radius;
        const count = Math.max(1, Math.ceil(length / step));
        const ds = length / count;
        for (let i = 0; i < count; ++i) {
            const mid = h + (curvature * ds) / 2;
            x += Math.cos(mid) * ds;
            y += Math.sin(mid) * ds;
            h += curvature * ds;
            s += ds;
            samples.push({ x, y, h, s });
        }
    });
    return samples;
}

function extended(samples, before, after) {
    const first = samples[0];
    const last = samples[samples.length - 1];
    const head = Array.from({ length: before / 2 }, (_, i) => {
        const d = before - i * 2;
        return { x: first.x - Math.cos(first.h) * d, y: first.y - Math.sin(first.h) * d, h: first.h, s: -d };
    });
    const tail = Array.from({ length: after / 2 }, (_, i) => {
        const d = (i + 1) * 2;
        return { x: last.x + Math.cos(last.h) * d, y: last.y + Math.sin(last.h) * d, h: last.h, s: last.s + d };
    });
    return [...head, ...samples, ...tail];
}

/** Point beside the path; d > 0 towards the high side. */
const offsetOf = (p, d) => [p.x + Math.sin(p.h) * d, p.y - Math.cos(p.h) * d];

function sampleAt(samples, s) {
    const i = samples.findIndex((p) => p.s >= s);
    if (i < 0) return samples[samples.length - 1];
    if (i === 0) return samples[0];
    const a = samples[i - 1];
    const b = samples[i];
    const t = (s - a.s) / (b.s - a.s || 1);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, h: a.h + (b.h - a.h) * t, s };
}

/** Splits a list of samples into runs outside the gaps [from, to] (for ink lines with openings). */
function withGaps(samples, points, gaps) {
    const runs = [];
    let current = [];
    samples.forEach((p, i) => {
        if (gaps.some(([from, to]) => p.s > from && p.s < to)) {
            if (current.length > 1) runs.push(current);
            current = [];
        } else {
            current.push(points[i]);
        }
    });
    if (current.length > 1) runs.push(current);
    return runs;
}

function grassTuft(base, normal, pen) {
    return [-0.5, 0, 0.5].map((spread) => {
        const a = Math.atan2(normal[1], normal[0]) + spread + pen.jitter(0.15);
        const length = pen.between(3.5, 6);
        return `M${r1(base[0])} ${r1(base[1])} L${r1(base[0] + Math.cos(a) * length)} ${r1(base[1] + Math.sin(a) * length)}`;
    }).join(' ');
}

/** One cliff piece. Returns the picture and the chain data (start and end of the cliff edge, end direction). */
function cliffPiece(pen, segments, { taperEnd = false, ramp = null } = {}) {
    const core = tracePath(segments);
    const length = core[core.length - 1].s;
    const path = extended(core, EXT, taperEnd ? 0 : EXT);
    const fade = length * 0.6;
    const faceWidth = (s) => (taperEnd ? FACE * Math.sin((clamp((length - s) / fade, 0, 1) * Math.PI) / 2) : FACE);
    const env = (s) => clamp(Math.min(s, taperEnd ? Infinity : length - s) / TAPER, 0, 1);
    const topNoise = noise(pen, length, 16, 2.2);
    const footNoise = noise(pen, length, 10, 5);
    const footFine = noise(pen, length, 4, 1.8);
    const lightNoise = noise(pen, length, 12, 3.5);
    const topOff = (s) => topNoise(s) * env(s);
    const footOff = (s) => topOff(s) - faceWidth(s) + (footNoise(s) + footFine(s)) * env(s) * (faceWidth(s) / FACE);
    const top = path.map((p) => offsetOf(p, topOff(p.s)));
    const foot = path.map((p) => offsetOf(p, footOff(p.s)));
    const parts = [];
    parts.push(fillPath([...top, ...[...foot].reverse()], CLIFF.face));
    const lightEdge = path.map((p) => offsetOf(p, topOff(p.s) - faceWidth(p.s) * 0.42 + lightNoise(p.s) * env(p.s)));
    parts.push(fillPath([...top, ...lightEdge.reverse()], CLIFF.light));
    const darkEdge = path.map((p) => offsetOf(p, footOff(p.s) + faceWidth(p.s) * 0.22));
    parts.push(fillPath([...darkEdge, ...[...foot].reverse()], CLIFF.dark, 0.45));
    // Hatching down the face: the typical mark of a cliff in the style.
    const hatches = [];
    for (let s = 3 + pen.random() * 4; s < length - 2; s += pen.between(3.5, 6.5)) {
        const w = faceWidth(s);
        if (w < 6) continue;
        const p = sampleAt(path, s);
        const q = sampleAt(path, s + pen.jitter(1.6));
        hatches.push(pathD([offsetOf(p, topOff(s) - 2.5), offsetOf(q, topOff(s) - w * pen.between(0.28, 0.78))]));
    }
    parts.push(`<path d="${hatches.join(' ')}" fill="none" stroke="${CLIFF.hatch}" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>`);
    // Cracks over the whole face split it into rock columns.
    for (let s = pen.between(10, 22); s < length - 8; s += pen.between(18, 32)) {
        const w = faceWidth(s);
        if (w < 12) continue;
        const crack = [0, 0.35, 0.7, 1].map((share) => offsetOf(sampleAt(path, s + pen.jitter(3)), topOff(s) - 1 - (w - 2) * share));
        parts.push(inkLine(crack, { width: 2, stroke: CLIFF.dark }));
    }
    // Broken strata line in the lower half.
    for (let s = pen.between(4, 16); s < length - 10; s += pen.between(26, 44)) {
        const end = Math.min(length - 4, s + pen.between(10, 24));
        const line = [];
        for (let t = s; t <= end; t += 4) line.push(offsetOf(sampleAt(path, t), topOff(t) - faceWidth(t) * 0.64 + pen.jitter(1)));
        if (line.length > 1 && faceWidth(s) > 14) parts.push(inkLine(line, { width: 1.5, stroke: CLIFF.dark, opacity: 0.9 }));
    }
    const topGaps = [];
    const footGaps = [];
    if (ramp) {
        const { at, run, width } = ramp;
        const corners = [
            offsetOf(sampleAt(path, at - width / 2), topOff(at - width / 2)), offsetOf(sampleAt(path, at + width / 2), topOff(at + width / 2)),
            offsetOf(sampleAt(path, at + run + width / 2), footOff(at + run + width / 2)), offsetOf(sampleAt(path, at + run - width / 2), footOff(at + run - width / 2)),
        ];
        parts.push(fillPath(corners, EARTH.light));
        parts.push(pen.paint(corners, '#a88b62', 10, { length: 8, angle: 0.4, spread: 1.2, opacity: 0.6 }));
        [0.2, 0.4, 0.6, 0.8].forEach((t) => parts.push(inkLine([lerp(corners[0], corners[3], t), lerp(corners[1], corners[2], t)], { width: 1.4, stroke: EARTH.mid })));
        parts.push(inkLine([corners[0], corners[3]], { width: 2.2 }), inkLine([corners[1], corners[2]], { width: 2.2 }));
        topGaps.push([at - width / 2, at + width / 2]);
        footGaps.push([at + run - width / 2, at + run + width / 2]);
    }
    withGaps(path, foot, footGaps).forEach((line) => parts.push(inkLine(line, { width: 2.8 })));
    withGaps(path, top, topGaps).forEach((line) => parts.push(inkLine(line, { width: 4.2 })));
    // Fallen rocks at the foot and grass on the high side, away from the open ends.
    const pebbles = [];
    for (let s = pen.between(10, 20); s < length - 12; s += pen.between(12, 26)) {
        if (faceWidth(s) < 12 || topGaps.length > 0 && footGaps.some(([from, to]) => s > from - 10 && s < to + 10)) continue;
        const r = pen.between(2.6, 7);
        const [x, y] = offsetOf(sampleAt(path, s), footOff(s) - r * pen.between(0.2, 0.9));
        parts.push(boulder(pen, x, y, r, { corners: 7 }));
        for (let k = 0; k < 2; ++k) {
            const [px, py] = offsetOf(sampleAt(path, s + pen.jitter(8)), footOff(s) - pen.between(5, 14));
            pebbles.push(circle(px, py, pen.between(1, 2), '#8f8a80', { width: 0.8, stroke: ROCK.line }));
        }
    }
    parts.push(pebbles.join(''));
    const tufts = [];
    for (let s = pen.between(8, 16); s < length - 8; s += pen.between(14, 26)) {
        if (topGaps.some(([from, to]) => s > from - 6 && s < to + 6)) continue;
        const p = sampleAt(path, s);
        tufts.push(grassTuft(offsetOf(p, topOff(s) + 3), [Math.sin(p.h), -Math.cos(p.h)], pen));
    }
    parts.push(`<path d="${tufts.join(' ')}" fill="none" stroke="${CLIFF.grass}" stroke-width="1.6" stroke-linecap="round"/>`);

    // Picture box in whole cells; the cliff edge enters at the left border, CLIFF_TOP + n cells below the top.
    const visible = core.flatMap((p) => [offsetOf(p, topOff(p.s) + 9), offsetOf(p, footOff(p.s) - 16)]);
    const minY = Math.min(...visible.map(([, y]) => y));
    const maxY = Math.max(...visible.map(([, y]) => y));
    const maxX = Math.max(...visible.map(([x]) => x));
    const shiftY = CLIFF_TOP + Math.max(0, Math.ceil((-minY - CLIFF_TOP) / CELL_PX)) * CELL_PX;
    const width = Math.max(CELL_PX, Math.ceil((maxX - 0.5) / CELL_PX) * CELL_PX);
    const height = Math.max(CELL_PX * 3, Math.ceil((maxY + shiftY) / CELL_PX) * CELL_PX);
    const clipCore = taperEnd ? extended(core, 0, 8) : core;
    const clip = [...clipCore.map((p) => offsetOf(p, CLIFF_CLIP_HIGH)), ...clipCore.map((p) => offsetOf(p, -(FACE + CLIFF_CLIP_LOW))).reverse()]
        .map(([x, y]) => [x, y + shiftY]);
    const last = core[core.length - 1];
    return {
        body: frame(pen, width, height, `<g transform="translate(0 ${shiftY})">${parts.join('')}</g>`, { clip }),
        width,
        height,
        chain: { start: [0, shiftY], end: [r1(last.x), r1(last.y + shiftY)], heading: last.h, open: !taperEnd },
    };
}

/** S-curve that moves the cliff edge by shift px (> 0: towards the high side) and ends horizontal at the right border. */
function sCurve(shift, angle) {
    const radius = Math.abs(shift) / (2 * (1 - Math.cos(angle)));
    const run = 2 * radius * Math.sin(angle);
    const width = Math.ceil((run + 40) / CELL_PX) * CELL_PX;
    const lead = (width - run) / 2;
    const turn = Math.sign(shift) * angle;
    return [{ line: lead }, { radius, turn }, { radius, turn: -turn }, { line: lead }];
}

const CLIFFS = [
    { name: 'Klippe gerade, 2 Felder', segments: [{ line: 2 * CELL_PX }] },
    { name: 'Klippe gerade, 4 Felder', segments: [{ line: 4 * CELL_PX }] },
    { name: 'Klippe gerade, 8 Felder', segments: [{ line: 8 * CELL_PX }] },
    { name: 'Klippe gerade, 12 Felder', segments: [{ line: 12 * CELL_PX }] },
    { name: 'Klippe Bogen 25° (Vorsprung)', segments: [{ radius: 12 * CELL_PX, turn: -deg(25) }] },
    { name: 'Klippe Bogen 25° (Bucht)', segments: [{ radius: 12 * CELL_PX, turn: deg(25) }] },
    { name: 'Klippe Bogen 45° (Vorsprung)', segments: [{ radius: 8 * CELL_PX, turn: -deg(45) }] },
    { name: 'Klippe Bogen 45° (Bucht)', segments: [{ radius: 8 * CELL_PX, turn: deg(45) }] },
    { name: 'Klippe Bogen 60° (Vorsprung)', segments: [{ radius: 6 * CELL_PX, turn: -deg(60) }] },
    { name: 'Klippe Bogen 60° (Bucht)', segments: [{ radius: 6 * CELL_PX, turn: deg(60) }] },
    { name: 'Klippe Bogen 90° (Vorsprung)', segments: [{ radius: 5 * CELL_PX, turn: -deg(90) }] },
    { name: 'Klippe Bogen 90° (Bucht)', segments: [{ radius: 5 * CELL_PX, turn: deg(90) }] },
    { name: 'Klippe Ecke 90° eng (Vorsprung)', segments: [{ line: 16 }, { radius: 88, turn: -deg(90) }, { line: 16 }] },
    { name: 'Klippe S-Kurve, Kante 1 Feld zurück', segments: sCurve(CELL_PX, deg(26)) },
    { name: 'Klippe S-Kurve, Kante 1 Feld vor', segments: sCurve(-CELL_PX, deg(26)) },
    { name: 'Klippe S-Kurve lang, Kante 2 Felder zurück', segments: sCurve(2 * CELL_PX, deg(34)) },
    { name: 'Klippe Auslauf (Ende)', segments: [{ line: 5 * CELL_PX }], taperEnd: true },
    { name: 'Klippe gerade mit Rampe, 8 Felder', segments: [{ line: 8 * CELL_PX }], ramp: { at: 96, run: 58, width: 40 } },
];

// Hedges and walls: shapes of the pieces

const BAND = 2 * CELL_PX;
const MID = CELL_PX;

/**
 * Shape of a piece. loops: closed outlines, each a list of edges (vertex lists, clockwise: the body lies right of
 * travel). The first and last vertex of every edge lie EXT behind an open end. runs: centre segments for the
 * texture (out = normal to the outer side; cutB = the end b is an open end; overlapA = start that covers the corner).
 * outer: edges that carry the parapet of the town wall.
 */
function straightShape(length, hw) {
    const top = [[-EXT, MID - hw], [length + EXT, MID - hw]];
    return {
        width: length, height: BAND, loops: [[top, [[length + EXT, MID + hw], [-EXT, MID + hw]]]],
        runs: [{ a: [0, MID], b: [length, MID], out: [0, -1], cutA: true, cutB: true }],
        outer: [{ vertices: top, cutStart: true, cutEnd: true }],
    };
}

function cornerShape(size, c, hw) {
    const outer = [[c - hw, size + EXT], [c - hw, c - hw], [size + EXT, c - hw]];
    return {
        width: size, height: size, loops: [[outer, [[size + EXT, c + hw], [c + hw, c + hw], [c + hw, size + EXT]]]],
        runs: [
            { a: [c - hw, c], b: [size, c], out: [0, -1], cutB: true },
            { a: [c, c + hw], b: [c, size], out: [-1, 0], cutB: true, overlapA: [c, c - hw] },
        ],
        outer: [{ vertices: outer, cutStart: true, cutEnd: true }],
    };
}

function teeShape(size, hw) {
    const sx = size / 2;
    const top = [[-EXT, MID - hw], [size + EXT, MID - hw]];
    return {
        width: size, height: size,
        loops: [[top, [[size + EXT, MID + hw], [sx + hw, MID + hw], [sx + hw, size + EXT]], [[sx - hw, size + EXT], [sx - hw, MID + hw], [-EXT, MID + hw]]]],
        runs: [
            { a: [0, MID], b: [size, MID], out: [0, -1], cutA: true, cutB: true },
            { a: [sx, MID + hw], b: [sx, size], out: [-1, 0], cutB: true, overlapA: [sx, MID] },
        ],
        outer: [{ vertices: top, cutStart: true, cutEnd: true }],
    };
}

/** Cap of a stub: round (hedges) or square (walls); direction +1 closes towards the right, -1 towards the left. */
function stubEdge(at, hw, round, direction, far) {
    if (direction > 0) {
        const cap = round
            ? circlePoints(at - hw, MID, hw, 7, -Math.PI / 2, Math.PI / 2)
            : [[at, MID - hw], [at, MID + hw]];
        return [[far, MID - hw], ...cap, [far, MID + hw]];
    }
    const cap = round
        ? circlePoints(at + hw, MID, hw, 7, Math.PI / 2, Math.PI * 1.5)
        : [[at, MID + hw], [at, MID - hw]];
    return [[far, MID + hw], ...cap, [far, MID - hw]];
}

function endShape(at, hw, round) {
    const edge = stubEdge(at, hw, round, 1, -EXT);
    return {
        width: BAND, height: BAND, loops: [[edge]],
        runs: [{ a: [at - (round ? hw * 0.7 : 0), MID], b: [0, MID], out: [0, -1], cutB: true }],
        outer: [{ vertices: round ? edge : edge.slice(0, 3), cutStart: true, cutEnd: round }],
    };
}

function gateShape(length, from, to, hw, round) {
    const left = stubEdge(from, hw, round, 1, -EXT);
    const right = stubEdge(to, hw, round, -1, length + EXT);
    return {
        width: length, height: BAND, loops: [[left], [right]], gate: [from, to],
        runs: [
            { a: [from - (round ? hw * 0.7 : 0), MID], b: [0, MID], out: [0, -1], cutB: true },
            { a: [to + (round ? hw * 0.7 : 0), MID], b: [length, MID], out: [0, -1], cutB: true },
        ],
        outer: round ? [] : [{ vertices: left.slice(0, 3), cutStart: true, cutEnd: false }, { vertices: right.slice(1), cutStart: false, cutEnd: true }],
    };
}

const PIECES = [
    { piece: 'straight2', label: 'gerade, 2 Felder', shape: (hw) => straightShape(2 * CELL_PX, hw) },
    { piece: 'straight4', label: 'gerade, 4 Felder', shape: (hw) => straightShape(4 * CELL_PX, hw) },
    { piece: 'straight8', label: 'gerade, 8 Felder', shape: (hw) => straightShape(8 * CELL_PX, hw) },
    { piece: 'corner', label: 'Ecke', shape: (hw) => cornerShape(4 * CELL_PX, MID, hw) },
    { piece: 'tee', label: 'T-Stück', shape: (hw) => teeShape(4 * CELL_PX, hw) },
    { piece: 'end', label: 'Ende', shape: (hw, round) => endShape(48, hw, round) },
    { piece: 'gate', label: 'Tor', shape: (hw, round) => gateShape(4 * CELL_PX, 40, 88, hw, round) },
];

/**
 * Dense outline of an edge with its texture: scallop (bumps), spike (thorns) or wobble (noise). Bumps fit exactly
 * between the vertices and the open ends, so every open end meets the neighbour piece at the nominal line.
 */
function edgePoints(pen, vertices, style) {
    const segments = vertices.slice(0, -1).map((a, i) => {
        const b = vertices[i + 1];
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return { a, length, ux: (b[0] - a[0]) / length, uy: (b[1] - a[1]) / length };
    });
    const total = segments.reduce((sum, segment) => sum + segment.length, 0);
    const wobble = style.kind === 'wobble' ? noise(pen, total, style.period, style.amp) : null;
    const out = [];
    let start = 0;
    segments.forEach((segment, i) => {
        const from = i === 0 ? EXT : 0;
        const to = i === segments.length - 1 ? segment.length - EXT : segment.length;
        const visible = to - from;
        const bumps = Math.max(1, Math.round(visible / style.period));
        const amps = Array.from({ length: bumps }, () => style.amp * pen.between(0.65, 1.15));
        const offset = (d) => {
            if (wobble) {
                const s = start + d;
                return wobble(s) * clamp(Math.min(s - EXT, total - EXT - s) / TAPER, 0, 1);
            }
            if (d <= from || d >= to) return 0;
            const u = ((d - from) / visible) * bumps;
            const k = Math.min(bumps - 1, Math.floor(u));
            const t = u - k;
            return amps[k] * (style.kind === 'spike' ? 1 - Math.abs(2 * t - 1) : Math.sin(Math.PI * t));
        };
        const steps = style.kind === 'spike' ? bumps * 2 : Math.max(1, Math.round(visible / 3));
        const marks = [...(from > 0 ? [0] : []), ...Array.from({ length: steps + 1 }, (_, k) => from + (visible * k) / steps), ...(to < segment.length ? [segment.length] : [])];
        marks.forEach((d, k) => {
            if (i > 0 && k === 0) return;
            const o = offset(d);
            out.push([segment.a[0] + segment.ux * d + segment.uy * o, segment.a[1] + segment.uy * d - segment.ux * o]);
        });
        start += segment.length;
    });
    return out;
}

/** Polyline moved to the right of travel (into the body of a clockwise outline), with mitred corners. */
function offsetPolyline(vertices, d) {
    const normals = vertices.slice(0, -1).map((a, i) => {
        const b = vertices[i + 1];
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
    });
    return vertices.map(([x, y], i) => {
        const n1 = normals[Math.max(0, i - 1)];
        const n2 = normals[Math.min(normals.length - 1, i)];
        const f = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
        return [x + (n1[0] + n2[0]) * f, y + (n1[1] + n2[1]) * f];
    });
}

const runLength = (run, overlap = false) => Math.hypot(run.b[0] - (overlap && run.overlapA ? run.overlapA : run.a)[0], run.b[1] - (overlap && run.overlapA ? run.overlapA : run.a)[1]);
/** Point on a run: d from the start a (or overlapA), off towards the outer side. */
function runPoint(run, d, off, overlap = false) {
    const a = overlap && run.overlapA ? run.overlapA : run.a;
    const length = runLength(run, overlap);
    const ux = (run.b[0] - a[0]) / length;
    const uy = (run.b[1] - a[1]) / length;
    return [a[0] + ux * d + run.out[0] * off, a[1] + uy * d + run.out[1] * off];
}
/** Stations along a run, aligned to the open end b (so the pattern runs on at the joint). */
function stations(run, period, overlap = false) {
    const length = runLength(run, overlap);
    const list = [];
    if (run.cutB) {
        for (let d = length - period / 2; d >= -0.01; d -= period) list.push(d);
    } else {
        for (let d = period / 2; d <= length + 0.01; d += period) list.push(d);
    }
    return list;
}
/** Rectangle along a run between the offsets lo and hi (towards the outer side), from d0 to d1. */
const runRect = (run, d0, d1, lo, hi, overlap = false) => [runPoint(run, d0, lo, overlap), runPoint(run, d1, lo, overlap), runPoint(run, d1, hi, overlap), runPoint(run, d0, hi, overlap)];

function bandOutlines(pen, shape, style) {
    const loops = shape.loops.map((edges) => edges.map((vertices) => edgePoints(pen, vertices, style)));
    return { edges: loops.flat(), polygons: loops.map((edges) => edges.flat()) };
}

// Hedges

const HEDGES = {
    box: {
        name: 'Buchshecke', hw: 15, edge: { kind: 'scallop', period: 8, amp: 2.4 },
        fill: '#4b7a41', light: '#6c9f58', dark: '#2f5530', ink: '#14251a',
    },
    wild: {
        name: 'Wildhecke', hw: 19, edge: { kind: 'scallop', period: 16, amp: 5.5 },
        fill: '#4f8446', light: '#6fa75d', dark: '#2f5a32', ink: '#14251a',
    },
    thorn: {
        name: 'Dornenhecke', hw: 18, edge: { kind: 'spike', period: 8, amp: 5.5 },
        fill: '#41603a', light: '#5d7d4a', dark: '#2b4128', ink: '#121d10',
    },
};

function hedgeTexture(pen, shape, type, key) {
    const { hw } = type;
    const parts = [];
    shape.runs.forEach((run) => {
        const length = runLength(run);
        if (key === 'box') {
            // Clipped top: a flat light band with fine cuts.
            parts.push(fillPath(runRect(run, -4, length + 4, -hw * 0.45, hw * 0.35), type.light, 0.85));
            const ticks = [];
            for (let d = pen.random() * 3; d < length; d += pen.between(2.2, 4)) {
                const [x, y] = runPoint(run, d, pen.between(-hw * 0.8, hw * 0.7));
                const s = pen.between(1.5, 3);
                ticks.push(`M${r1(x - s * run.out[0])} ${r1(y - s * run.out[1])} L${r1(x + s * run.out[0])} ${r1(y + s * run.out[1])}`);
            }
            parts.push(`<path d="${ticks.join(' ')}" fill="none" stroke="${type.dark}" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>`);
            parts.push(fillPath(runRect(run, -4, length + 4, -hw - 2, -hw * 0.62), type.dark, 0.35));
        } else {
            for (let d = pen.random() * 8; d < length; d += pen.between(7, 12)) {
                const [x, y] = runPoint(run, d, pen.between(-hw * 0.4, hw * 0.4));
                const r = pen.between(hw * 0.35, hw * 0.55);
                parts.push(`<path d="${blobD(pen, x, y, r, 6, { bulge: 1.3 })}" fill="${pen.random() > 0.5 ? type.light : type.dark}" opacity="${key === 'thorn' ? 0.6 : 0.7}"/>`);
            }
            const marks = [];
            for (let d = pen.random() * 5; d < length; d += pen.between(4, 8)) {
                const [x, y] = runPoint(run, d, pen.between(-hw * 0.75, hw * 0.75));
                marks.push(leafTicks(pen, x, y, 6, 1, type.dark, 2.6));
            }
            parts.push(tickPath(marks.join(' '), key === 'thorn' ? '#1f2f1b' : type.dark, 1.5));
        }
    });
    return parts.join('');
}

/** Decoration above the ink edge: flowers (wild), tendrils and berries (thorn); kept away from the open ends. */
function hedgeOverlay(pen, shape, type, key) {
    if (key === 'box') return '';
    const parts = [];
    shape.runs.forEach((run) => {
        const length = runLength(run);
        const inner = (d) => (run.cutA ? d > 10 : true) && (run.cutB ? d < length - 10 : true);
        if (key === 'wild') {
            for (let d = pen.random() * 10; d < length; d += pen.between(6, 13)) {
                if (!inner(d)) continue;
                const [x, y] = runPoint(run, d, pen.between(-type.hw * 0.85, type.hw * 0.85));
                const color = ['#f4f0e2', '#eaa5b8', '#f2d36b', '#f4f0e2'][Math.floor(pen.random() * 4)];
                parts.push(circlePoints(x, y, 2, 5, pen.random()).map(([px, py]) => circle(px, py, 1.6, color, { width: 0.5, stroke: '#5b4a3a' })).join('')
                    + circle(x, y, 1, color === '#f2d36b' ? '#b5812e' : '#e0b43c'));
            }
        } else {
            for (let d = pen.random() * 14; d < length; d += pen.between(12, 22)) {
                if (!inner(d)) continue;
                const side = pen.random() > 0.5 ? 1 : -1;
                const base = runPoint(run, d, side * type.hw * 0.4);
                const tip = runPoint(run, d + pen.jitter(8), side * (type.hw + pen.between(5, 9)));
                const ctrl = runPoint(run, d + pen.jitter(10), side * type.hw * 1.1);
                parts.push(`<path d="M${r1(base[0])} ${r1(base[1])} Q${r1(ctrl[0])} ${r1(ctrl[1])} ${r1(tip[0])} ${r1(tip[1])}" fill="none" stroke="#2a1d17" stroke-width="2.6" stroke-linecap="round"/>`
                    + `<path d="M${r1(base[0])} ${r1(base[1])} Q${r1(ctrl[0])} ${r1(ctrl[1])} ${r1(tip[0])} ${r1(tip[1])}" fill="none" stroke="#7b4f3f" stroke-width="1.2" stroke-linecap="round"/>`);
            }
            for (let d = pen.random() * 9; d < length; d += pen.between(7, 13)) {
                if (!inner(d)) continue;
                const [x, y] = runPoint(run, d, pen.between(-type.hw * 0.7, type.hw * 0.7));
                parts.push([[0, 0], [2.2, 0.8], [0.6, 2.4]].map(([dx, dy]) => circle(x + dx, y + dy, 1.7, '#3a1f3f', { width: 0.6, stroke: '#140b14' })).join('')
                    + circle(x - 0.5, y - 0.5, 0.6, '#b58fb8'));
            }
        }
    });
    return parts.join('');
}

function hedgeGate(pen, shape) {
    const [from, to] = shape.gate;
    const posts = [from + 4, to - 4];
    const leaf = (x, direction) => {
        const angle = direction * deg(22);
        const frame = rotated(rect(x, MID - 2.5, direction * 19, 5).map(([px, py]) => [px, py]), x, MID, angle);
        return pen.shape(frame, WOOD.light, { width: 1.8, amount: 0.2 })
            + inkLine(rotated([[x + direction * 4, MID], [x + direction * 16, MID]], x, MID, angle), { width: 1, stroke: WOOD.dark });
    };
    return {
        below: `<ellipse cx="${(from + to) / 2}" cy="${MID}" rx="${(to - from) / 2 + 2}" ry="22" fill="${EARTH.light}" opacity="0.55"/>`,
        above: leaf(posts[0], 1) + leaf(posts[1], -1) + posts.map((x) => pen.shape(rect(x - 4, MID - 4, 8, 8), WOOD.mid, { width: 2, amount: 0.2 })).join(''),
    };
}

function drawHedge(pen, key, type, piece) {
    const shape = piece.shape(type.hw, true);
    const { edges, polygons } = bandOutlines(pen, shape, type.edge);
    const body = polygons.map((polygon) => fillPath(polygon, type.fill)).join('')
        + clipped(pen, polygons, hedgeTexture(pen, shape, type, key))
        + edges.map((edge) => inkLine(edge, { width: 3, stroke: type.ink })).join('')
        + hedgeOverlay(pen, shape, type, key);
    const gate = shape.gate ? hedgeGate(pen, shape) : { below: '', above: '' };
    return { shape, content: gate.below + body + gate.above };
}

// Walls

const WALLS = {
    drystone: { name: 'Trockenmauer', hw: 12, mapTypes: OUTDOOR },
    town: { name: 'Stadtmauer', hw: 26, parapet: 11, mapTypes: ['CITY', 'RUIN', 'BATTLEMAP'] },
    palisade: { name: 'Palisade', hw: 16, mapTypes: ['VILLAGE', 'RUIN', 'BATTLEMAP'] },
};
const WALKWAY = '#c4bcab';
const WALKWAY_JOINT = '#8f887b';

/** Rounded field stone between d0 and d1 on a run, centred at the offset off. */
function fieldStone(pen, run, d0, d1, off, across) {
    const half = (d1 - d0) / 2 - 0.9;
    const middle = (d0 + d1) / 2;
    const points = Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const c = Math.cos(a);
        const s = Math.sin(a);
        // Rounded rectangle: the root flattens the sides of the ellipse.
        const x = Math.sign(c) * Math.abs(c) ** 0.55 * half * (1 + pen.jitter(0.1));
        const y = Math.sign(s) * Math.abs(s) ** 0.55 * across * (1 + pen.jitter(0.14));
        return runPoint(run, middle + x, off + y);
    });
    const fill = [STONE.light, STONE.mid, STONE.top, STONE.light, '#b3aa9a'][Math.floor(pen.random() * 5)];
    return pen.shape(points, fill, { width: 1.5, amount: 0.5 });
}

/** Irregular rows of field stones along the runs; a joint meets every open end. */
function dryStones(pen, shape, hw) {
    const stones = [];
    shape.runs.forEach((run) => {
        const length = runLength(run);
        const through = new Set();
        [[hw * 0.5, 0], [-hw * 0.5, 0.5]].forEach(([off, stagger], row) => {
            const cuts = [0];
            let d = pen.between(5, 15) * (stagger > 0 ? 0.6 : 1);
            while (d < length - 5) {
                cuts.push(d);
                d += pen.between(7, 16);
            }
            cuts.push(length);
            cuts.slice(0, -1).forEach((d0, k) => {
                const d1 = cuts[k + 1];
                if (row === 1 && [...through].some(([t0, t1]) => d0 < t1 - 3 && d1 > t0 + 3)) return;
                // Now and then a through stone covers the whole width of the wall.
                if (row === 0 && d1 - d0 > 10 && pen.random() < 0.18) {
                    through.add([d0, d1]);
                    stones.push(fieldStone(pen, run, d0, d1, 0, hw - 1.5));
                    return;
                }
                stones.push(fieldStone(pen, run, d0, d1, off + pen.jitter(0.8), hw * 0.5 - 1.3 + pen.jitter(0.8)));
            });
        });
        for (let d = pen.random() * 20; d < length - 6; d += pen.between(18, 34)) {
            const [x, y] = runPoint(run, d, pen.jitter(hw * 0.6));
            stones.push(circle(x, y, pen.between(1.4, 2.4), ROCK.moss, { opacity: 0.85 }));
        }
    });
    return stones.join('');
}

function townParapet(pen, shape, hw, width) {
    const parts = [];
    shape.outer.forEach(({ vertices, cutStart, cutEnd }) => {
        const inner = offsetPolyline(vertices, width);
        parts.push(fillPath([...vertices, ...[...inner].reverse()], STONE.mid));
        parts.push(pen.paint([...vertices, ...[...inner].reverse()], STONE.dark, Math.round(vertices.length * 6), { length: 6, angle: 0, spread: 3, opacity: 0.35 }));
        parts.push(pen.line(inner, { width: 2, amount: 0.4 }));
        const merlons = [];
        vertices.slice(0, -1).forEach((a, i) => {
            const b = vertices[i + 1];
            const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
            const ux = (b[0] - a[0]) / length;
            const uy = (b[1] - a[1]) / length;
            const nx = -uy;
            const ny = ux;
            const startCut = i === 0 && cutStart;
            const endCut = i === vertices.length - 2 && cutEnd;
            const from = startCut ? EXT : width;
            const to = endCut ? length - EXT : length - width;
            const list = [];
            if (endCut) for (let d = to - 8; d - 4.5 >= from - 0.01; d -= 16) list.push(d);
            else if (startCut) for (let d = from + 8; d + 4.5 <= to + 0.01; d += 16) list.push(d);
            else for (let d = from + ((to - from) % 16) / 2 + 8; d + 4.5 <= to + 0.01; d += 16) list.push(d);
            list.forEach((d) => {
                const cx = a[0] + ux * d + nx * (width / 2);
                const cy = a[1] + uy * d + ny * (width / 2);
                const half = (width - 3.5) / 2;
                merlons.push(pen.shape([[cx - ux * 4.5 - nx * half, cy - uy * 4.5 - ny * half], [cx + ux * 4.5 - nx * half, cy + uy * 4.5 - ny * half],
                    [cx + ux * 4.5 + nx * half, cy + uy * 4.5 + ny * half], [cx - ux * 4.5 + nx * half, cy - uy * 4.5 + ny * half]], STONE.top, { width: 1.6, amount: 0.2 }));
            });
        });
        // Corner merlons where two parapet sides meet.
        const middle = offsetPolyline(vertices, width / 2);
        vertices.slice(1, -1).forEach((_, i) => {
            const [cx, cy] = middle[i + 1];
            const half = (width - 3.5) / 2;
            merlons.push(pen.shape(rect(cx - half, cy - half, half * 2, half * 2), STONE.top, { width: 1.6, amount: 0.2 }));
        });
        parts.push(merlons.join(''));
    });
    return parts.join('');
}

function walkway(pen, shape, hw, parapet) {
    const joints = [];
    shape.runs.forEach((run) => {
        const length = runLength(run);
        stations(run, 16).forEach((d) => {
            const at = d + 8 <= length ? d + 8 : d - 8;
            joints.push(pathD([runPoint(run, at, -hw), runPoint(run, at, hw - parapet)]));
        });
        joints.push(pathD([runPoint(run, -EXT, -parapet / 2), runPoint(run, length + EXT, -parapet / 2)]));
    });
    return `<path d="${joints.join(' ')}" fill="none" stroke="${WALKWAY_JOINT}" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>`;
}

function palisadeLogs(pen, shape, hw) {
    const seen = new Set();
    const logs = [];
    shape.runs.forEach((run) => {
        stations(run, 16, true).forEach((d) => {
            const [x, y] = runPoint(run, d, hw / 2, true);
            const id = `${Math.round(x)}:${Math.round(y)}`;
            if (seen.has(id)) return;
            seen.add(id);
            const r = 8.2 + pen.jitter(0.4);
            logs.push(circle(x, y, r, WOOD.mid, { width: 2.2 })
                + circle(x, y, r * 0.62, 'none', { stroke: '#a77f52', width: 1.2 })
                + circle(x + pen.jitter(1), y + pen.jitter(1), 1.6, WOOD.dark));
        });
    });
    return logs.join('');
}

function wallGate(pen, key, shape, hw) {
    const [from, to] = shape.gate;
    const span = to - from;
    if (key === 'drystone') {
        const pillars = [from - 4, to + 4].map((x) => pen.shape(rect(x - 9, MID - hw - 3, 18, hw * 2 + 6), STONE.light, { width: 2.4, amount: 0.4 }));
        const gate = pen.shape(rect(from + 6, MID - 3, span - 12, 6), WOOD.light, { width: 1.8, amount: 0.2 })
            + inkLine([[from + 8, MID - 2], [to - 8, MID + 2]], { width: 1.2, stroke: WOOD.dark })
            + [from + 18, to - 18].map((x) => inkLine([[x, MID - 3], [x, MID + 3]], { width: 1.2, stroke: WOOD.dark })).join('');
        return { below: `<ellipse cx="${(from + to) / 2}" cy="${MID}" rx="${span / 2}" ry="20" fill="${EARTH.light}" opacity="0.5"/>`, above: gate + pillars.join('') };
    }
    if (key === 'town') {
        const floor = rect(from - 2, MID - hw, span + 4, hw * 2);
        const cobbles = Array.from({ length: 26 }, () => circle(pen.between(from + 2, to - 2), pen.between(MID - hw + 3, MID + hw - 3), pen.between(2, 3.2), '#b3a58e', { width: 0.8, stroke: '#7d705e' })).join('');
        const leaf = (x, direction) => {
            const door = rotated(rect(x, MID - 4, direction * span / 2, 8), x, MID - 4, direction * deg(38));
            return pen.shape(door, '#7a5233', { width: 2.2, amount: 0.2 })
                + inkLine([lerp(door[0], door[3], 0.5), lerp(door[1], door[2], 0.5)], { width: 1.2, stroke: '#3b3632' });
        };
        const portcullis = inkLine([[from, MID - hw + 7], [to, MID - hw + 7]], { width: 2.4, stroke: '#3b3632' })
            + Array.from({ length: 7 }, (_, i) => inkLine([[from + 4 + i * (span - 8) / 6, MID - hw + 4], [from + 4 + i * (span - 8) / 6, MID - hw + 10]], { width: 1.6, stroke: '#3b3632' })).join('');
        return { below: fillPath(floor, EARTH.light) + cobbles, above: portcullis + leaf(from, 1) + leaf(to, -1) };
    }
    const y = MID + hw / 2;
    const postR = 7.5;
    const posts = [from + 2, to - 2].map((x) => circle(x, y, postR, WOOD.mid, { width: 2.4 }) + circle(x, y, postR * 0.55, 'none', { stroke: '#a77f52', width: 1.2 }));
    const leafLength = (span - 4 - postR * 2) / 2 + 1;
    const leaf = (x, direction) => {
        const hinge = x + direction * postR;
        const board = rotated(rect(hinge, y - 3.5, direction * leafLength, 7), hinge, y, direction * deg(28));
        const stakes = [0.25, 0.5, 0.75].map((t) => inkLine([lerp(board[0], board[1], t), lerp(board[3], board[2], t)], { width: 1.1, stroke: WOOD.dark })).join('');
        return pen.shape(board, WOOD.light, { width: 2, amount: 0.2 }) + stakes;
    };
    return { below: `<ellipse cx="${(from + to) / 2}" cy="${MID}" rx="${span / 2}" ry="22" fill="${EARTH.light}" opacity="0.5"/>`, above: leaf(from + 2, 1) + leaf(to - 2, -1) + posts.join('') };
}

function wallEndMark(pen, key, shape, hw) {
    if (key === 'drystone') return pen.shape(rect(36, MID - hw - 2, 14, hw * 2 + 4), STONE.light, { width: 2.2, amount: 0.4 });
    if (key === 'palisade') return circle(42, MID + hw / 2, 10, WOOD.mid, { width: 2.4 }) + circle(42, MID + hw / 2, 5.5, 'none', { stroke: '#a77f52', width: 1.2 });
    return '';
}

/** Body of a wall piece (shared by the wall pieces and the corner towers). */
function wallBody(pen, key, shape) {
    const { hw } = WALLS[key];
    const style = { kind: 'wobble', period: 12, amp: key === 'drystone' ? 1.3 : 0.8 };
    const { edges, polygons } = bandOutlines(pen, shape, style);
    const gate = shape.gate ? wallGate(pen, key, shape, hw) : { below: '', above: '' };
    const parts = [gate.below];
    if (key === 'drystone') {
        parts.push(polygons.map((polygon) => fillPath(polygon, '#6c6862')).join(''));
        parts.push(edges.map((edge) => inkLine(edge, { width: 2.8 })).join(''));
        parts.push(clipped(pen, polygons.map((polygon) => polygon), dryStones(pen, shape, hw)));
    } else if (key === 'town') {
        const { parapet } = WALLS.town;
        parts.push(polygons.map((polygon) => fillPath(polygon, WALKWAY)).join(''));
        parts.push(clipped(pen, polygons, walkway(pen, shape, hw, parapet)
            + polygons.map((polygon) => pen.paint(polygon, '#a39b8b', 30, { length: 7, angle: 0.3, spread: 2, opacity: 0.35 })).join('')
            + townParapet(pen, shape, hw, parapet)));
        parts.push(edges.map((edge) => inkLine(edge, { width: INK_WIDTH })).join(''));
    } else {
        parts.push(polygons.map((polygon) => fillPath(polygon, WOOD.light)).join(''));
        const planks = [];
        shape.runs.forEach((run) => {
            const length = runLength(run);
            stations(run, 5.333).forEach((d) => planks.push(pathD([runPoint(run, d + 2.67, -hw), runPoint(run, d + 2.67, 0)])));
            planks.push(pathD([runPoint(run, -EXT, -hw * 0.5), runPoint(run, length + EXT, -hw * 0.5)]));
        });
        parts.push(clipped(pen, polygons, `<path d="${planks.join(' ')}" fill="none" stroke="${WOOD.dark}" stroke-width="1.1" opacity="0.65"/>`));
        parts.push(edges.map((edge) => inkLine(edge, { width: 2.6 })).join(''));
        parts.push(palisadeLogs(pen, shape, hw));
    }
    parts.push(gate.above);
    return parts.join('');
}

function drawWall(pen, key, piece) {
    const { hw } = WALLS[key];
    const shape = piece.shape(hw, false);
    return { shape, content: wallBody(pen, key, shape) + (piece.piece === 'end' ? wallEndMark(pen, key, shape, hw) : '') };
}

// Corner towers of the town wall: 5 x 5 cells, wall centre line 2 cells from the top and left border.

const TOWER_BOX = 5 * CELL_PX;
const TOWER_C = 2 * CELL_PX;

function towerShape() {
    const { hw } = WALLS.town;
    const shape = cornerShape(TOWER_BOX, TOWER_C, hw);
    return shape;
}

function merlonRing(pen, cx, cy, r, count, size) {
    return circlePoints(cx, cy, r, count).map(([x, y]) => {
        const a = Math.atan2(y - cy, x - cx);
        return pen.shape(rotated(rect(x - size / 2, y - size / 2, size, size), x, y, a), STONE.top, { width: 1.6, amount: 0.2 });
    }).join('');
}

function flagstones(pen, polygon, spacing = 14) {
    const xs = polygon.map(([x]) => x);
    const ys = polygon.map(([, y]) => y);
    const lines = [];
    for (let x = Math.min(...xs); x < Math.max(...xs); x += spacing) lines.push(pathD([[x, Math.min(...ys)], [x + pen.jitter(1), Math.max(...ys)]]));
    for (let y = Math.min(...ys) + spacing / 2; y < Math.max(...ys); y += spacing) lines.push(pathD([[Math.min(...xs), y], [Math.max(...xs), y + pen.jitter(1)]]));
    return fillPath(polygon, WALKWAY) + clipped(pen, [polygon], `<path d="${lines.join(' ')}" fill="none" stroke="${WALKWAY_JOINT}" stroke-width="1.3" opacity="0.8"/>`);
}

const TOWERS = [
    {
        name: 'Stadtmauer-Ecke mit Rundturm',
        draw: (pen, c) => {
            const r = 58;
            const floor = circlePoints(c, c, r - 14, 26);
            const planks = [];
            for (let x = c - r; x < c + r; x += 7) planks.push(pathD([[x, c - r], [x, c + r]]));
            return pen.shape(circlePoints(c, c, r, 32), STONE.mid, { amount: 0.8 })
                + pen.paint(circlePoints(c, c, r, 32), STONE.dark, 24, { length: 7, spread: 3, opacity: 0.35 })
                + merlonRing(pen, c, c, r - 7, 16, 9)
                + fillPath(floor, WOOD.light)
                + clipped(pen, [floor], `<path d="${planks.join(' ')}" fill="none" stroke="${WOOD.dark}" stroke-width="1.2" opacity="0.7"/>`)
                + pen.shape(floor, 'none', { width: 2.4, amount: 0.5 })
                + pen.shape(rect(c + 6, c + 4, 15, 15), WOOD.mid, { width: 2, amount: 0.2 })
                + inkLine([[c + 8, c + 6], [c + 19, c + 17]], { width: 1.2, stroke: WOOD.dark })
                + circle(c - 16, c + 12, 6, WOOD.mid, { width: 2 }) + circle(c - 16, c + 12, 3.6, 'none', { stroke: WOOD.dark, width: 1.2 })
                + pen.shape(rect(c - 22, c - 24, 12, 12), WOOD.light, { width: 1.8, amount: 0.2 });
        },
    },
    {
        name: 'Stadtmauer-Ecke mit Vierkantturm und Balliste',
        draw: (pen, c) => {
            const half = 54;
            const outer = rect(c - half, c - half, half * 2, half * 2);
            const inner = rect(c - half + 13, c - half + 13, half * 2 - 26, half * 2 - 26);
            const merlons = [];
            for (let k = 0; k < 6; ++k) {
                const t = c - half + 13 + k * ((half * 2 - 26) / 5);
                [[t, c - half + 6.5], [t, c + half - 6.5], [c - half + 6.5, t], [c + half - 6.5, t]].forEach(([x, y]) =>
                    merlons.push(pen.shape(rect(x - 4.5, y - 4.5, 9, 9), STONE.top, { width: 1.6, amount: 0.2 })));
            }
            const angle = deg(-135);
            const stock = rotated(rect(c - 8, c - 4, 52, 8), c, c, angle);
            const bowTips = rotated([[c + 34, c - 26], [c + 34, c + 26]], c, c, angle);
            const bowMid = rotated([[c + 44, c]], c, c, angle)[0];
            const back = rotated([[c + 2, c]], c, c, angle)[0];
            const bow = `M${r1(bowTips[0][0])} ${r1(bowTips[0][1])} Q${r1(bowMid[0] * 2 - (bowTips[0][0] + bowTips[1][0]) / 2)} ${r1(bowMid[1] * 2 - (bowTips[0][1] + bowTips[1][1]) / 2)} ${r1(bowTips[1][0])} ${r1(bowTips[1][1])}`;
            return pen.shape(outer, STONE.mid, { amount: 0.8 })
                + pen.paint(outer, STONE.dark, 26, { length: 7, spread: 3, opacity: 0.35 })
                + flagstones(pen, inner)
                + pen.shape(inner, 'none', { width: 2.2, amount: 0.4 })
                + merlons.join('')
                + circle(c, c, 14, WOOD.mid, { width: 2.2 })
                + inkLine([bowTips[0], back, bowTips[1]], { width: 1.1, stroke: '#3b3632' })
                + `<path d="${bow}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="${bow}" fill="none" stroke="${WOOD.mid}" stroke-width="3" stroke-linecap="round"/>`
                + pen.shape(stock, WOOD.light, { width: 2.2, amount: 0.2 })
                + inkLine(rotated([[c + 4, c], [c + 50, c]], c, c, angle), { width: 1.4, stroke: '#3b3632' })
                + [0, 4, 8].map((dy) => inkLine([[c + 18, c + 24 + dy], [c + 40, c + 20 + dy]], { width: 1.8, stroke: '#4a3a2a' })).join('');
        },
    },
    {
        name: 'Stadtmauer-Ecke mit Kegeldachturm',
        draw: (pen, c) => {
            const r = 56;
            const roofColor = PALETTE.red;
            const rays = circlePoints(c, c, r - 9, 16).map(([x, y]) => pen.line([[c + (x - c) * 0.12, c + (y - c) * 0.12], [x, y]], { width: 1.6, amount: 0.4, stroke: '#6e3e33' })).join('');
            const dashes = circlePoints(c, c, r - 9, 32).map(([x, y]) => inkLine([[x, y], [c + (x - c) * 0.86, c + (y - c) * 0.86]], { width: 1.6, stroke: INK })).join('');
            return pen.shape(circlePoints(c, c, r, 32), STONE.mid, { amount: 0.8 })
                + pen.shape(circlePoints(c, c, r - 8, 30), roofColor.light, { width: 2.8, amount: 0.5 })
                + pen.paint(circlePoints(c, c, r - 10, 24), roofColor.dark, 18, { length: 14, angle: 0.8, opacity: 0.45 })
                + pen.paint(circlePoints(c, c, r - 10, 24), roofColor.paint, 10, { length: 12, angle: -0.8, opacity: 0.4 })
                + rays + dashes
                + circle(c, c, 5, STONE.top, { width: 2 });
        },
    },
    {
        name: 'Stadtmauer-Ecke mit Bastion',
        draw: (pen, c) => {
            const u = [-Math.SQRT1_2, -Math.SQRT1_2];
            const v = [Math.SQRT1_2, -Math.SQRT1_2];
            const at = (a, b) => [c + u[0] * a + v[0] * b, c + u[1] * a + v[1] * b];
            // Clockwise: left flank (bottom left), left shoulder, tip, right shoulder, right flank.
            const front = [at(-6, -36), at(30, -36), at(82, 0), at(30, 36), at(-6, 36)];
            const outline = [...front, at(-30, 22), at(-30, -22)];
            const terrace = offsetPolyline([...outline, outline[0]], 13).slice(0, -1);
            const merlons = [];
            front.slice(0, -1).forEach((a, i) => {
                const b = front[i + 1];
                const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
                const inner = offsetPolyline([a, b], 6.5);
                for (let d = 12; d < length - 8; d += 14) {
                    const [x, y] = lerp(inner[0], inner[1], d / length);
                    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
                    merlons.push(pen.shape(rotated(rect(x - 4.5, y - 4, 9, 8), x, y, angle), STONE.top, { width: 1.6, amount: 0.2 }));
                }
            });
            const balls = [[0, 0], [7, 1], [3, 6], [10, 7], [-4, 6]].map(([dx, dy]) => circle(c + 14 + dx, c + 10 + dy, 3.6, '#5d5a55', { width: 1.2 })).join('');
            return pen.shape(outline, STONE.mid, { amount: 0.8 })
                + pen.paint(outline, STONE.dark, 30, { length: 7, spread: 3, opacity: 0.35 })
                + flagstones(pen, terrace)
                + pen.shape(terrace, 'none', { width: 2.2, amount: 0.4 })
                + merlons.join('')
                + balls
                + circle(c - 12, c - 12, 7, '#4a4743', { width: 2 }) + circle(c - 12, c - 12, 4, '#e8923a') + circle(c - 12, c - 12, 2, '#f7d36b');
        },
    },
    {
        name: 'Stadtmauer-Ecke mit Walmdachturm und Erkern',
        draw: (pen, c) => {
            const half = 46;
            const turret = (x, y) => pen.shape(circlePoints(x, y, 13, 16), STONE.mid, { width: 2.4, amount: 0.4 })
                + pen.shape(circlePoints(x, y, 9, 14), PALETTE.slate.light, { width: 2, amount: 0.3 })
                + circlePoints(x, y, 9, 8).map(([px, py]) => inkLine([[x, y], [px, py]], { width: 1.1, stroke: '#3c4a66' })).join('');
            return pen.shape(rect(c - half - 4, c - half - 4, half * 2 + 8, half * 2 + 8), STONE.mid, { amount: 0.8 })
                + roof(pen, c - half, c - half, half * 2, half * 2, PALETTE.slate, { kind: 'hip' })
                + turret(c - half - 2, c - half - 2) + turret(c + half + 2, c - half - 2) + turret(c - half - 2, c + half + 2);
        },
    },
];

// Trees

const TREE_COLORS = {
    oak: { ink: '#14251a', base: '#3f6e3a', mid: '#4f8445', light: '#6aa15a', mark: '#28492b' },
    birch: { ink: '#1d2a14', base: '#86ab50', light: '#b0cd70', mark: '#5b7e35', bark: '#efebe0' },
    fir: { ink: '#0f2119', dark: '#25493a', mid: '#336049', light: '#4d7f60', tip: '#6c9d78' },
    pine: { ink: '#13231a', dark: '#2d5033', mid: '#3f6b44', light: '#5d8c55' },
    willow: { ink: '#1b2a14', base: '#7a9c4f', light: '#a9c574', dark: '#56753a' },
    fruit: { ink: '#14251a', base: '#4e8443', light: '#6fa65a', mark: '#2f5a32' },
    bush: { ink: '#14251a', base: '#5a8a46', light: '#79ad5f', mark: '#33603a' },
};

function oak(pen, cx, cy, r) {
    const c = TREE_COLORS.oak;
    const clusters = Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + pen.jitter(0.4);
        const d = r * pen.between(0.3, 0.46);
        return [cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * pen.between(0.34, 0.44)];
    });
    return `<path d="${blobD(pen, cx, cy, r, Math.max(7, Math.round(r / 6.5)), { bulge: 1.4, vary: 0.12 })}" fill="${c.base}" stroke="${c.ink}" stroke-width="${INK_WIDTH}" stroke-linejoin="round"/>`
        + [...clusters, [cx - r * 0.06, cy - r * 0.08, r * 0.4]].map(([x, y, rr]) =>
            `<path d="${blobD(pen, x, y, rr, 6, { bulge: 1.3 })}" fill="${c.mid}"/>`
            + `<path d="${blobD(pen, x - rr * 0.22, y - rr * 0.25, rr * 0.55, 5, { bulge: 1.3 })}" fill="${c.light}" opacity="0.75"/>`
            + inkLine(circlePoints(x, y, rr * 0.92, 6, Math.PI * 0.05, Math.PI * 0.85), { width: 1.8, stroke: c.mark, opacity: 0.85 })).join('')
        + tickPath(leafTicks(pen, cx, cy, r, Math.round(r / 3), c.mark, r * 0.08), c.mark, 1.5);
}

function birch(pen, cx, cy, r) {
    const c = TREE_COLORS.birch;
    const branches = Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + pen.jitter(0.3);
        const end = [cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7];
        const line = [[cx, cy], lerp([cx, cy], end, 0.5).map((value) => value + pen.jitter(2)), end];
        return inkLine(line, { width: 4.4, stroke: c.ink }) + inkLine(line, { width: 2.4, stroke: c.bark })
            + inkLine([lerp(line[0], line[1], 0.6), lerp(line[0], line[1], 0.75)], { width: 1.4, stroke: c.ink });
    }).join('');
    const blobs = Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + pen.jitter(0.2);
        const d = r * pen.between(0.48, 0.6);
        return blobD(pen, cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * pen.between(0.3, 0.38), 6, { bulge: 1.3 });
    });
    const inner = Array.from({ length: 3 }, (_, i) => {
        const a = (i / 3) * Math.PI * 2 + pen.random();
        return blobD(pen, cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3, r * 0.2, 5, { bulge: 1.3 });
    });
    blobs.push(...inner);
    // Leaf dots as zero-length strokes with round caps: one path per colour keeps forests small.
    const spots = Array.from({ length: Math.round(r * 0.9) }, () => {
        const a = pen.random() * Math.PI * 2;
        const d = r * pen.between(0.35, 0.9);
        return { light: pen.random() > 0.4, d: `M${r1(cx + Math.cos(a) * d)} ${r1(cy + Math.sin(a) * d)}h0` };
    });
    const dots = [[true, c.light], [false, c.mark]].map(([light, color]) =>
        `<path d="${spots.filter((spot) => spot.light === light).map((spot) => spot.d).join('')}" stroke="${color}" stroke-width="2.8" stroke-linecap="round"/>`).join('');
    return circle(cx, cy, r * 0.32, '#5f7a3a', { opacity: 0.6 })
        + branches
        + blobs.map((d) => `<path d="${d}" fill="${c.ink}" stroke="${c.ink}" stroke-width="${INK_WIDTH * 1.6}" stroke-linejoin="round"/>`).join('')
        + blobs.map((d) => `<path d="${d}" fill="${c.base}"/>`).join('')
        + dots;
}

function fir(pen, cx, cy, r, count = 15) {
    const c = TREE_COLORS.fir;
    const needles = tickPath(circlePoints(cx, cy, r * 0.88, count * 2, pen.random()).map(([x, y]) => pathD([lerp([cx, cy], [x, y], 0.45), [x, y]])).join(' '), c.light, 1.1)
        .replace('/>', ' opacity="0.55"/>');
    return pen.shape(star(pen, cx, cy, r, 0.74, count), c.dark, { width: 3, amount: 0.3, stroke: c.ink })
        + needles
        + pen.shape(star(pen, cx, cy, r * 0.72, 0.7, count - 3), c.mid, { width: 1.6, amount: 0.2, stroke: c.ink })
        + pen.shape(star(pen, cx, cy, r * 0.45, 0.68, count - 6), c.light, { width: 1.4, amount: 0.2, stroke: c.ink })
        + pen.shape(star(pen, cx, cy, r * 0.2, 0.6, 6), c.tip, { width: 1.2, amount: 0.1, stroke: c.ink });
}

function pine(pen, cx, cy, r) {
    const c = TREE_COLORS.pine;
    const tufts = [[cx, cy, r * 0.38], ...Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 + pen.jitter(0.3);
        const d = r * pen.between(0.52, 0.64);
        return [cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * pen.between(0.3, 0.38)];
    })];
    const outlines = tufts.map(([x, y, rr]) => pathD(star(pen, x, y, rr, 0.66, 10), true));
    return outlines.map((d) => `<path d="${d}" fill="${c.ink}" stroke="${c.ink}" stroke-width="${INK_WIDTH * 1.5}" stroke-linejoin="round"/>`).join('')
        + outlines.map((d) => `<path d="${d}" fill="${c.mid}"/>`).join('')
        + tufts.map(([x, y, rr]) => pen.shape(star(pen, x - rr * 0.1, y - rr * 0.1, rr * 0.55, 0.6, 8), c.light, { width: 1, amount: 0.1, stroke: c.dark })).join('')
        + tickPath(tufts.map(([x, y, rr]) => circlePoints(x, y, rr * 0.8, 8, pen.random()).map(([px, py]) => pathD([lerp([x, y], [px, py], 0.4), [px, py]])).join(' ')).join(' '), c.dark, 1)
        + circle(cx, cy, r * 0.07, '#6b4a2f', { width: 1.2, stroke: c.ink });
}

function willow(pen, cx, cy, r) {
    const c = TREE_COLORS.willow;
    // Hanging twigs: a soft, finely fringed outline and many thin strands falling outward from the centre.
    const fringeOf = (radius, count) => Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        const d = i % 2 === 0 ? radius * pen.between(0.93, 1.03) : radius * pen.between(0.84, 0.9);
        return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
    });
    const strandsOf = Array.from({ length: 56 }, (_, i) => {
        const a = (i / 56) * Math.PI * 2 + pen.jitter(0.06);
        const swirl = pen.between(0.06, 0.16);
        const length = r * pen.between(0.6, 0.93);
        const start = [cx + Math.cos(a) * r * pen.between(0.12, 0.35), cy + Math.sin(a) * r * pen.between(0.12, 0.35)];
        const ctrl = [cx + Math.cos(a + swirl * 0.2) * length * 0.6, cy + Math.sin(a + swirl * 0.2) * length * 0.6];
        const end = [cx + Math.cos(a + swirl) * length, cy + Math.sin(a + swirl) * length];
        return { dark: i % 3 === 0, d: `M${r1(start[0])} ${r1(start[1])} Q${r1(ctrl[0])} ${r1(ctrl[1])} ${r1(end[0])} ${r1(end[1])}` };
    });
    const strands = [[true, c.dark, 1.3], [false, c.light, 1.7]].map(([dark, color, width]) =>
        `<path d="${strandsOf.filter((strand) => strand.dark === dark).map((strand) => strand.d).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="0.9"/>`).join('');
    return pen.shape(fringeOf(r, 96), c.base, { width: 2.6, amount: 0.2, stroke: c.ink })
        + pen.fillOnly(fringeOf(r * 0.72, 60), '#8db15f', 0.7)
        + strands
        + `<path d="${blobD(pen, cx, cy, r * 0.2, 6)}" fill="${c.light}" stroke="${c.dark}" stroke-width="1.2"/>`;
}

const FRUIT = { apple: '#c9412e', pear: '#d8b83e', blossom: '#f2bccb' };

function fruitTree(pen, cx, cy, r, kind) {
    const c = TREE_COLORS.fruit;
    const fruits = Array.from({ length: Math.round(r / (kind === 'blossom' ? 2.2 : 3.2)) }, () => {
        const a = pen.random() * Math.PI * 2;
        const d = Math.sqrt(pen.random()) * r * 0.82;
        const x = cx + Math.cos(a) * d;
        const y = cy + Math.sin(a) * d;
        if (kind === 'blossom') return circlePoints(x, y, 1.8, 5, pen.random()).map(([px, py]) => circle(px, py, 1.5, pen.random() > 0.3 ? FRUIT.blossom : '#fbf2f4')).join('') + circle(x, y, 0.8, '#e2b43c');
        return circle(x, y, 2.7, FRUIT[kind], { width: 1, stroke: '#3a1d14' }) + circle(x - 0.8, y - 0.8, 0.8, '#fff3d6', { opacity: 0.8 });
    }).join('');
    return `<path d="${blobD(pen, cx, cy, r, Math.max(9, Math.round(r / 4)), { bulge: 1.25, vary: 0.06 })}" fill="${c.base}" stroke="${c.ink}" stroke-width="${INK_WIDTH}" stroke-linejoin="round"/>`
        + `<path d="${blobD(pen, cx - r * 0.12, cy - r * 0.14, r * 0.62, 8)}" fill="${c.light}" opacity="0.6"/>`
        + tickPath(leafTicks(pen, cx, cy, r, Math.round(r / 3), c.mark, r * 0.09), c.mark, 1.4)
        + fruits;
}

function bush(pen, cx, cy, r) {
    const c = TREE_COLORS.bush;
    return `<path d="${blobD(pen, cx, cy, r, 7, { bulge: 1.35 })}" fill="${c.base}" stroke="${c.ink}" stroke-width="2.6" stroke-linejoin="round"/>`
        + `<path d="${blobD(pen, cx - r * 0.15, cy - r * 0.15, r * 0.55, 5)}" fill="${c.light}" opacity="0.7"/>`
        + tickPath(leafTicks(pen, cx, cy, r, 3, c.mark, r * 0.16), c.mark, 1.3);
}

const TREE_DRAW = {
    oak, birch, fir, pine, willow, bush,
    apple: (pen, x, y, r) => fruitTree(pen, x, y, r, 'apple'),
    pear: (pen, x, y, r) => fruitTree(pen, x, y, r, 'pear'),
    blossom: (pen, x, y, r) => fruitTree(pen, x, y, r, 'blossom'),
};

/** Single tree or a few crowns in one picture. crowns: [kind, x, y, r] in a box of size x size. */
function treeStamp(pen, size, crowns) {
    return frame(pen, size[0], size[1], crowns.map(([kind, x, y, r]) => TREE_DRAW[kind](pen, x, y, r)).join(''));
}

const TREES = [
    { type: 'oak', n: 1, name: 'Eiche gross', size: [6, 18], cells: 6, box: [132, 132], crowns: [['oak', 64, 64, 56]] },
    { type: 'oak', n: 2, name: 'Eiche mittel', size: [4, 12], cells: 4, box: [100, 100], crowns: [['oak', 49, 49, 41]] },
    { type: 'oak', n: 3, name: 'Eiche breit (zwei Stämme)', size: [6, 20], cells: 7, box: [170, 124], crowns: [['oak', 62, 66, 48], ['oak', 112, 56, 44]] },
    { type: 'birch', n: 1, name: 'Birke', size: [3, 10], cells: 3, box: [92, 92], crowns: [['birch', 45, 45, 38]] },
    { type: 'birch', n: 2, name: 'Birke schlank', size: [2, 7], cells: 2, box: [68, 68], crowns: [['birch', 33, 33, 27]] },
    { type: 'birch', n: 3, name: 'Birken (Paar)', size: [4, 12], cells: 4, box: [130, 104], crowns: [['birch', 44, 58, 34], ['birch', 88, 42, 32]] },
    { type: 'fir', n: 1, name: 'Tanne gross', size: [4, 12], cells: 4, box: [108, 108], crowns: [['fir', 53, 53, 46]] },
    { type: 'fir', n: 2, name: 'Tanne klein', size: [2, 7], cells: 2, box: [70, 70], crowns: [['fir', 34, 34, 28]] },
    { type: 'fir', n: 3, name: 'Kiefer', size: [4, 12], cells: 4, box: [108, 108], crowns: [['pine', 53, 53, 45]] },
    { type: 'willow', n: 1, name: 'Weide gross', size: [5, 16], cells: 5, box: [124, 124], crowns: [['willow', 61, 61, 54]] },
    { type: 'willow', n: 2, name: 'Weide klein', size: [3, 9], cells: 3, box: [84, 84], crowns: [['willow', 41, 41, 35]] },
    { type: 'willow', n: 3, name: 'Weiden (Paar)', size: [6, 18], cells: 6, box: [160, 120], crowns: [['willow', 56, 62, 46], ['willow', 110, 56, 40]] },
    { type: 'fruit', n: 1, name: 'Apfelbaum', size: [3, 9], cells: 3, box: [84, 84], crowns: [['apple', 41, 41, 35]] },
    { type: 'fruit', n: 2, name: 'Birnbaum', size: [3, 9], cells: 3, box: [80, 80], crowns: [['pear', 39, 39, 33]] },
    { type: 'fruit', n: 3, name: 'Kirschbaum (Blüte)', size: [3, 9], cells: 3, box: [88, 88], crowns: [['blossom', 43, 43, 37]] },
];

// Forests

/** Random crowns inside the area without too much overlap; small crowns first, so tall trees lie on top. */
function placeCrowns(pen, count, mix, inside, gap) {
    const total = mix.reduce((sum, [, weight]) => sum + weight, 0);
    const crowns = [];
    for (let attempt = 0; attempt < count * 60 && crowns.length < count; ++attempt) {
        let pick = pen.random() * total;
        const [kind, , rMin, rMax] = mix.find(([, weight]) => (pick -= weight) < 0) ?? mix[0];
        const r = pen.between(rMin, rMax);
        const x = pen.between(r, 1000);
        const y = pen.between(r, 1000);
        const point = inside(x, y, r);
        if (!point) continue;
        if (crowns.some(([, ox, oy, or]) => Math.hypot(ox - point[0], oy - point[1]) < (or + r) * gap)) continue;
        crowns.push([kind, point[0], point[1], r]);
    }
    return crowns.sort((a, b) => a[3] - b[3]);
}

/** Area: ellipse with a ragged border, in a box of width x height. Returns a function (x, y in 0..1000) -> point. */
function raggedEllipse(pen, width, height, margin = 6) {
    const phase = pen.random() * Math.PI * 2;
    return (x, y, r) => {
        const px = (x / 1000) * width;
        const py = (y / 1000) * height;
        const dx = (px - width / 2) / (width / 2 - margin - r);
        const dy = (py - height / 2) / (height / 2 - margin - r);
        if (width / 2 - margin - r <= 0 || height / 2 - margin - r <= 0) return null;
        // The crown and its shadow must stay inside the picture.
        if (px - r < 4 || px + r > width - 8 || py - r < 4 || py + r > height - 8) return null;
        const a = Math.atan2(dy, dx);
        return Math.hypot(dx, dy) <= 1.05 + 0.1 * Math.sin(3 * a + phase) - 0.05 ? [px, py] : null;
    };
}

function forestFloor(crowns, color, opacity) {
    return `<g opacity="${opacity}">${crowns.map(([, x, y, r]) => circle(x, y, r * 1.12, color)).join('')}</g>`;
}

function forestStamp(pen, width, height, { count, mix, gap, floor, area }) {
    const crowns = placeCrowns(pen, count, mix, area ?? raggedEllipse(pen, width, height), gap);
    return frame(pen, width, height, (floor ? forestFloor(crowns, floor[0], floor[1]) : '') + crowns.map(([kind, x, y, r]) => TREE_DRAW[kind](pen, x, y, r)).join(''));
}

const FORESTS = [
    { name: 'Nadelwald dicht', size: [12, 60], cells: 20, box: [300, 230], count: 34, mix: [['fir', 3, 18, 30], ['pine', 1, 18, 26]], gap: 0.62, floor: ['#22402f', 0.6] },
    { name: 'Nadelwald licht', size: [12, 60], cells: 20, box: [300, 230], count: 22, mix: [['fir', 3, 15, 26], ['pine', 2, 16, 26], ['bush', 1, 7, 11]], gap: 1.02, floor: ['#3e5c35', 0.25] },
    { name: 'Mischwald dicht', size: [12, 60], cells: 20, box: [300, 230], count: 30, mix: [['oak', 3, 22, 34], ['fir', 2, 16, 26], ['birch', 1, 16, 22]], gap: 0.66, floor: ['#28452c', 0.55] },
    { name: 'Mischwald gross', size: [20, 90], cells: 28, box: [420, 300], count: 46, mix: [['oak', 3, 22, 36], ['fir', 2, 16, 28], ['birch', 1, 15, 22], ['pine', 1, 16, 24]], gap: 0.68, floor: ['#28452c', 0.55] },
    { name: 'Eichenhain', size: [12, 60], cells: 20, box: [300, 230], count: 16, mix: [['oak', 5, 24, 38], ['bush', 1, 8, 12]], gap: 0.85, floor: ['#3e5c35', 0.3] },
    { name: 'Birkenhain licht', size: [10, 50], cells: 16, box: [260, 200], count: 18, mix: [['birch', 5, 15, 24], ['bush', 1, 6, 10]], gap: 1.05, floor: ['#5d7a43', 0.22] },
    {
        name: 'Waldrand (Streifen)', size: [15, 80], cells: 28, box: [420, 130], count: 30, gap: 0.72, floor: ['#2c4a2f', 0.45],
        mix: [['oak', 2, 18, 28], ['fir', 2, 14, 24], ['birch', 1, 13, 18], ['bush', 2, 7, 11]],
        // Dense at the top (forest side), open towards the bottom edge (field side).
        area: (x, y, r) => {
            const px = (x / 1000) * 420;
            const py = (y / 1000) * 130;
            if (px < r + 6 || px > 420 - r - 10 || py < r + 6 || py > 130 - r - 10) return null;
            return Math.pow(py / 130, 1.6) < (Math.sin(px / 37) * 0.08 + 0.62) ? [px, py] : null;
        },
    },
    {
        name: 'Obstwiese', size: [12, 50], cells: 18, box: [280, 210], count: 0, mix: [], gap: 1, floor: null,
        rows: { kinds: ['apple', 'pear', 'apple', 'blossom'], columns: 5, lines: 4, r: [19, 24] },
    },
    { name: 'Weidengruppe am Ufer', size: [10, 50], cells: 16, box: [260, 190], count: 9, mix: [['willow', 5, 22, 34], ['bush', 1, 8, 12]], gap: 0.8, floor: ['#56763f', 0.25], reeds: true },
];

function orchard(pen, width, height, rows) {
    const crowns = [];
    for (let line = 0; line < rows.lines; ++line) {
        for (let column = 0; column < rows.columns; ++column) {
            if (pen.random() < 0.1) continue;
            const x = 34 + (column * (width - 68)) / (rows.columns - 1) + pen.jitter(4) + (line % 2) * 6;
            const y = 32 + (line * (height - 64)) / (rows.lines - 1) + pen.jitter(4);
            crowns.push([rows.kinds[(line + column) % rows.kinds.length], x, y, pen.between(...rows.r)]);
        }
    }
    return frame(pen, width, height, crowns.map(([kind, x, y, r]) => TREE_DRAW[kind](pen, x, y, r)).join(''));
}

function reeds(pen, x, y) {
    return Array.from({ length: 7 }, (_, i) => {
        const a = -Math.PI / 2 + (i - 3) * 0.32 + pen.jitter(0.1);
        const l = pen.between(8, 13);
        return inkLine([[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], { width: 1.6, stroke: '#4f6b2e' })
            + (i % 2 === 0 ? `<ellipse cx="${r1(x + Math.cos(a) * l)}" cy="${r1(y + Math.sin(a) * l)}" rx="1.6" ry="3.2" fill="#6b4a2e" transform="rotate(${r1((a * 180) / Math.PI + 90)} ${r1(x + Math.cos(a) * l)} ${r1(y + Math.sin(a) * l)})"/>` : '');
    }).join('');
}

// Rocks and decorations

const ROCKS = [
    { name: 'Findling', size: [0.8, 6], cells: 2, box: [84, 76], draw: (pen) => boulder(pen, 42, 38, 30, { stretch: 1.15, corners: 16, round: true }) },
    { name: 'Felsblock kantig', size: [0.8, 6], cells: 2, box: [84, 76], draw: (pen) => boulder(pen, 42, 38, 30, { stretch: 1.2, corners: 6 }) },
    {
        name: 'Gespaltener Felsen', size: [1, 6], cells: 2, box: [96, 84],
        draw: (pen) => boulder(pen, 34, 40, 24, { stretch: 1.1, corners: 7, angle: 0.3 }) + boulder(pen, 64, 46, 22, { stretch: 1.1, corners: 7, angle: 0.4 })
            + [[48, 70, 3], [54, 20, 2.4], [80, 70, 2]].map(([x, y, r]) => boulder(pen, x, y, r, { corners: 6 })).join(''),
    },
    { name: 'Bemooster Felsen', size: [0.8, 6], cells: 2, box: [88, 80], draw: (pen) => boulder(pen, 44, 40, 32, { stretch: 1.1, corners: 9, moss: true }) },
    {
        name: 'Felsgruppe klein', size: [1.5, 8], cells: 3, box: [110, 96],
        draw: (pen) => [[40, 44, 22], [76, 58, 17], [58, 24, 11], [26, 74, 7], [86, 30, 5]].map(([x, y, r]) => boulder(pen, x, y, r, { stretch: 1.1 })).join(''),
    },
    {
        name: 'Felsgruppe gross', size: [3, 14], cells: 5, box: [170, 140],
        draw: (pen) => [[58, 62, 32], [110, 80, 28], [96, 34, 18], [40, 108, 16], [140, 40, 12], [150, 112, 10], [24, 38, 9], [80, 120, 7], [126, 126, 5], [72, 20, 5]]
            .map(([x, y, r], i) => boulder(pen, x, y, r, { stretch: 1.1, moss: i === 1 })).join(''),
    },
    {
        name: 'Geröll', size: [1, 10], cells: 4, box: [140, 110],
        draw: (pen) => {
            const stones = [];
            for (let i = 0; i < 46; ++i) {
                const a = pen.between(0, Math.PI * 2);
                const d = Math.sqrt(pen.random());
                const x = 70 + Math.cos(a) * d * 58;
                const y = 55 + Math.sin(a) * d * 42;
                stones.push([x, y, (1 - d) * 6 + pen.between(2, 4)]);
            }
            stones.push([60, 50, 13], [86, 62, 10]);
            return stones.sort((a, b) => a[2] - b[2]).map(([x, y, r]) => boulder(pen, x, y, r, { corners: 6 })).join('');
        },
    },
    {
        name: 'Felsplatten', size: [1, 8], cells: 3, box: [124, 100],
        draw: (pen) => [[44, 40, 28, 1.4], [88, 64, 22, 1.3], [40, 80, 12, 1.2], [96, 24, 10, 1.2]].map(([x, y, r, s]) => boulder(pen, x, y, r, { stretch: s, corners: 7, flat: true })).join(''),
    },
];

function stump(pen) {
    const cx = 48;
    const cy = 46;
    const r = 24;
    const roots = Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + pen.jitter(0.3);
        const bend = pen.jitter(0.35);
        const at = (d, side) => [cx + Math.cos(a + bend * (d / r - 0.7)) * d + Math.cos(a + Math.PI / 2) * side, cy + Math.sin(a + bend * (d / r - 0.7)) * d + Math.sin(a + Math.PI / 2) * side];
        const length = r * pen.between(1.25, 1.5);
        const root = [at(r * 0.7, 0), at(r * 1.05, 0), at(length, 0)];
        return inkLine(root, { width: 12 }) + inkLine(root, { width: 7.4, stroke: '#7a5638' })
            + inkLine([at(r * 0.95, -1), at(length - 2, -1)], { width: 1.1, stroke: '#9a7552' });
    }).join('');
    const rings = [0.62, 0.42, 0.22].map((share) => pen.shape(circlePoints(cx + 1, cy + 1, r * share, 14), 'none', { width: 1.2, amount: 0.4, stroke: '#a47648' })).join('');
    return roots
        + pen.shape(circlePoints(cx, cy, r, 20), '#6e4c30', { amount: 0.6 })
        + pen.shape(circlePoints(cx, cy, r * 0.8, 18), '#ddb987', { width: 1.6, amount: 0.4, stroke: '#8b6541' })
        + rings
        + inkLine([[cx + 2, cy], [cx + r * 0.7, cy - r * 0.3]], { width: 1.4, stroke: '#6e4c30' })
        + `<path d="${blobD(pen, cx - r * 0.85, cy + r * 0.2, 5, 5)}" fill="${ROCK.moss}"/>`;
}

function log(pen) {
    const body = [[22, 40], [60, 34], [120, 36], [176, 38], [178, 60], [120, 63], [60, 62], [22, 58]];
    const bark = Array.from({ length: 7 }, (_, i) => pen.line([[30 + pen.jitter(4), 40 + i * 3], [100 + pen.jitter(20), 40 + i * 3 + pen.jitter(1)], [166, 41 + i * 3]], { width: 1.3, stroke: '#4f3826', amount: 0.6 })).join('');
    const stubs = [[70, 34, -1], [130, 63, 1], [150, 36, -1]].map(([x, y, d]) => pen.shape([[x - 4, y], [x + 4, y], [x + 7, y + d * 10], [x - 1, y + d * 11]], '#7b5a3c', { width: 2, amount: 0.3 })).join('');
    const end = `<ellipse cx="176" cy="49" rx="8" ry="12.5" fill="#dcb886" stroke="${INK}" stroke-width="2.4"/><ellipse cx="176" cy="49" rx="4.5" ry="7.5" fill="none" stroke="#a47648" stroke-width="1.2"/><ellipse cx="176" cy="49" rx="1.8" ry="3" fill="none" stroke="#a47648" stroke-width="1"/>`;
    const mushrooms = [[46, 64], [52, 66], [104, 33]].map(([x, y]) => circle(x, y, 3, '#c8553b', { width: 1, stroke: INK }) + circle(x - 1, y - 1, 0.8, '#fff')).join('');
    return stubs + pen.shape(body, '#7b5a3c', { amount: 0.8 }) + pen.fillOnly([[26, 42], [120, 38], [172, 40], [172, 45], [26, 46]], '#9a7552', 0.8) + bark + end
        + `<path d="${blobD(pen, 88, 52, 8, 6)}" fill="${ROCK.moss}" opacity="0.85"/>` + mushrooms;
}

function woodpile(pen) {
    const logs = Array.from({ length: 6 }, (_, i) => {
        const y = 22 + i * 13;
        const x0 = 18 + pen.jitter(3);
        const x1 = 120 + pen.jitter(3);
        return pen.shape([[x0, y], [x1, y + pen.jitter(1)], [x1 + 4, y + 6], [x1, y + 12], [x0, y + 12], [x0 - 3, y + 6]], i % 2 === 0 ? '#8a6545' : '#7b5a3c', { width: 2.2, amount: 0.3 })
            + pen.fillOnly([[x0 + 4, y + 2], [x1 - 4, y + 2], [x1 - 4, y + 6], [x0 + 4, y + 6]], WOOD.light, 0.85)
            + inkLine([[x0 + 10, y + 9], [x1 - 14, y + 9]], { width: 1, stroke: '#4f3826', opacity: 0.8 })
            + `<ellipse cx="${r1(x0)}" cy="${y + 6}" rx="4.5" ry="6.4" fill="#ddb987" stroke="${INK}" stroke-width="1.8"/>`
            + `<ellipse cx="${r1(x0)}" cy="${y + 6}" rx="2" ry="3" fill="none" stroke="#a47648" stroke-width="1"/>`;
    }).join('');
    const block = pen.shape(circlePoints(150, 74, 15, 16), '#6e4c30', { amount: 0.4 }) + pen.shape(circlePoints(150, 74, 11.5, 14), '#ddb987', { width: 1.4, amount: 0.2, stroke: '#8b6541' })
        + pen.shape(circlePoints(150, 74, 6, 10), 'none', { width: 1, amount: 0.2, stroke: '#a47648' });
    const axe = inkLine([[146, 70], [166, 52]], { width: 4.4 }) + inkLine([[146, 70], [166, 52]], { width: 2.2, stroke: WOOD.light })
        + pen.shape([[142, 66], [150, 74], [144, 80], [136, 72]], '#9aa0a6', { width: 1.8, amount: 0.1 });
    const chips = Array.from({ length: 9 }, () => {
        const x = pen.between(130, 172);
        const y = pen.between(90, 104);
        return pen.shape(rotated(rect(x, y, 6, 3), x, y, pen.random() * Math.PI), WOOD.light, { width: 1, amount: 0.1 });
    }).join('');
    return logs + block + axe + chips;
}

function stoneCircle(pen) {
    const cx = 80;
    const cy = 80;
    const ring = `<circle cx="${cx}" cy="${cy}" r="58" fill="none" stroke="${EARTH.light}" stroke-width="14" opacity="0.5"/>`;
    const stones = circlePoints(cx, cy, 58, 7, -Math.PI / 2).map(([x, y]) => {
        const a = Math.atan2(y - cy, x - cx) + Math.PI / 2;
        const outline = rotated(rect(x - 10, y - 7, 20, 14), x, y, a);
        return pen.shape(outline, ROCK.dark, { width: 2.8, amount: 0.8 })
            + pen.fillOnly(rotated(rect(x - 7, y - 5, 13, 9), x - 1, y - 1, a), ROCK.light)
            + inkLine(rotated([[x - 4, y - 1], [x, y + 2], [x + 4, y - 1]], x, y, a), { width: 1.1, stroke: '#5b6f8a' });
    }).join('');
    const altar = pen.shape(rect(cx - 17, cy - 11, 34, 22), ROCK.base, { width: 2.8, amount: 0.6 }) + pen.fillOnly(rect(cx - 13, cy - 8, 24, 14), ROCK.light)
        + inkLine([[cx - 8, cy - 2], [cx - 4, cy + 3], [cx, cy - 2], [cx + 4, cy + 3], [cx + 8, cy - 2]], { width: 1.2, stroke: '#5b6f8a' });
    return ring + stones + altar;
}

function haystack(pen, cx, cy, r) {
    const swirl = Array.from({ length: 3 }, (_, k) => pen.line(circlePoints(cx, cy, r * (0.3 + k * 0.22), 9, k, k + Math.PI * 1.6), { width: 1.6, amount: 0.6, stroke: '#a7823a' })).join('');
    const straws = Array.from({ length: Math.round(r * 0.9) }, () => {
        const a = pen.random() * Math.PI * 2;
        const d = r * pen.between(0.2, 0.95);
        const x = cx + Math.cos(a) * d;
        const y = cy + Math.sin(a) * d;
        return `M${r1(x)} ${r1(y)} l${r1(Math.cos(a + 1.4) * 4)} ${r1(Math.sin(a + 1.4) * 4)}`;
    }).join(' ');
    const loose = Array.from({ length: 12 }, () => {
        const a = pen.random() * Math.PI * 2;
        const x = cx + Math.cos(a) * r * pen.between(1.05, 1.3);
        const y = cy + Math.sin(a) * r * pen.between(1.05, 1.3);
        return `M${r1(x)} ${r1(y)} l${r1(pen.jitter(4))} ${r1(pen.jitter(4))}`;
    }).join(' ');
    return `<path d="${loose}" stroke="#c9a24f" stroke-width="1.4" stroke-linecap="round"/>`
        + pen.shape(circlePoints(cx, cy, r, 22), '#d8b462', { amount: 1.2 })
        + pen.fillOnly(circlePoints(cx - r * 0.15, cy - r * 0.15, r * 0.6, 16), '#ead08a', 0.8)
        + swirl
        + `<path d="${straws}" stroke="#f1dc9c" stroke-width="1.2" stroke-linecap="round" opacity="0.9"/>`
        + circle(cx, cy, r * 0.12, '#b38f3f', { width: 1.4 });
}

function signpost(pen) {
    const c = 60;
    const arm = (angle, length) => {
        const board = rotated([[c + 4, c - 5], [c + length, c - 5], [c + length + 7, c], [c + length, c + 5], [c + 4, c + 5]], c, c, angle);
        const writing = rotated([[c + 12, c - 1], [c + 18, c + 1], [c + 22, c - 1.5], [c + 28, c + 1], [c + 34, c - 1]], c, c, angle);
        return pen.shape(board, WOOD.light, { width: 2.2, amount: 0.3 }) + inkLine(writing.slice(0, Math.max(3, Math.round(length / 9))), { width: 1.2, stroke: '#4a3a2a' });
    };
    return `<ellipse cx="${c}" cy="${c}" rx="17" ry="15" fill="${EARTH.light}" opacity="0.6"/>`
        + [[c - 14, c + 10, 4], [c + 12, c + 13, 3.4], [c - 9, c - 13, 3]].map(([x, y, r]) => boulder(pen, x, y, r, { corners: 6 })).join('')
        + arm(deg(-25), 44) + arm(deg(160), 38) + arm(deg(78), 30)
        + pen.shape(rect(c - 5.5, c - 5.5, 11, 11), WOOD.mid, { width: 2.4, amount: 0.2 })
        + circle(c, c, 2, WOOD.dark);
}

function cartWreck(pen) {
    const bed = rotated([[34, 30], [118, 30], [124, 40], [110, 52], [124, 80], [34, 80]], 80, 55, deg(10));
    const planks = [42, 54, 66].map((y) => inkLine(rotated([[38, y], [116, y]], 80, 55, deg(10)), { width: 1.3, stroke: WOOD.dark })).join('');
    const wheel = (x, y, r) => circle(x, y, r, WOOD.mid, { width: 2.6 }) + circle(x, y, r * 0.72, 'none', { stroke: WOOD.dark, width: 1.4 })
        + circlePoints(x, y, r * 0.72, 8, 0.2).map(([px, py]) => inkLine([[x, y], [px, py]], { width: 1.4, stroke: WOOD.dark })).join('')
        + circle(x, y, r * 0.2, WOOD.light, { width: 1.4 });
    const halfWheel = rotated(rect(46, 80, 26, 7), 80, 55, deg(10));
    const shaft = inkLine([[14, 52], [34, 47]], { width: 4.6 }) + inkLine([[14, 52], [34, 47]], { width: 2.4, stroke: WOOD.light });
    const looseShaft = rotated(rect(118, 98, 40, 5), 138, 100, deg(-20));
    const boards = [[24, 96, 0.5], [148, 20, -0.4]].map(([x, y, a]) => pen.shape(rotated(rect(x, y, 22, 6), x, y, a), WOOD.light, { width: 1.8, amount: 0.2 })).join('');
    const sack = `<path d="${blobD(pen, 70, 52, 10, 6)}" fill="#cdb488" stroke="${INK}" stroke-width="2"/>` + inkLine([[66, 46], [72, 44]], { width: 1.4, stroke: '#7a5a3a' });
    return pen.shape(halfWheel, WOOD.dark, { width: 2.2, amount: 0.2 })
        + pen.shape(bed, WOOD.mid, { amount: 0.6 }) + planks
        + pen.shape(rotated(rect(34, 30, 90, 5), 80, 55, deg(10)), WOOD.light, { width: 1.8, amount: 0.2 })
        + shaft + sack
        + wheel(146, 64, 20) + pen.shape(looseShaft, WOOD.light, { width: 2, amount: 0.2 }) + boards;
}

const DECOS = [
    { name: 'Baumstumpf', size: [0.6, 4], cells: 2, box: [100, 96], draw: stump },
    { name: 'Baumstamm (liegend)', size: [2, 12], cells: 5, box: [200, 96], draw: log },
    { name: 'Holzstapel mit Hackklotz', size: [1.5, 6], cells: 4, box: [184, 120], draw: woodpile },
    { name: 'Steinkreis', size: [4, 20], cells: 6, box: [160, 160], draw: stoneCircle },
    { name: 'Heuhaufen', size: [2, 8], cells: 3, box: [150, 110], draw: (pen) => haystack(pen, 54, 54, 36) + haystack(pen, 116, 70, 24) },
    { name: 'Wegweiser', size: [1, 4], cells: 2, box: [120, 120], draw: signpost },
    { name: 'Karrenwrack', size: [2, 8], cells: 4, box: [180, 120], draw: cartWreck },
];

// Stamp list

/** Size range around the default size (footprint cells x 1.5 m), so a new piece always starts at its nominal scale. */
function pieceSize(cells) {
    const nominal = Math.max(...cells) * CELL_M;
    return [Math.round(nominal * 0.5 * 2) / 2, nominal * 4];
}

function stampOf(key, name, section, mapTypes, size, cells, body) {
    return { key, name, section, mapTypes, size, cells, flag: null, body };
}

/** Chain data of the cliff pieces (start, end and end direction of the cliff edge in picture px), for tools only. */
export const landscapeChains = {};

function buildStamps() {
    const stamps = [];
    const pen = (key) => new Pen(key, seedOf(key));

    CLIFFS.forEach((cliff, i) => {
        const key = `ls-cliff-${i + 1}`;
        const piece = cliffPiece(pen(key), cliff.segments, cliff);
        const cells = [piece.width / CELL_PX, piece.height / CELL_PX];
        landscapeChains[key] = piece.chain;
        stamps.push(stampOf(key, cliff.name, 'TERRAIN', OUTDOOR, pieceSize(cells), cells, piece.body));
    });

    ROCKS.forEach((rock, i) => {
        const key = `ls-rock-${i + 1}`;
        const drawPen = pen(key);
        stamps.push(stampOf(key, rock.name, 'DECO', [], rock.size, [rock.cells, Math.max(1, Math.round((rock.cells * rock.box[1]) / rock.box[0]))],
            frame(drawPen, rock.box[0], rock.box[1], rock.draw(drawPen))));
    });

    DECOS.forEach((deco, i) => {
        const key = `ls-deco-${i + 1}`;
        const drawPen = pen(key);
        stamps.push(stampOf(key, deco.name, 'DECO', OUTDOOR, deco.size, [deco.cells, Math.max(1, Math.round((deco.cells * deco.box[1]) / deco.box[0]))],
            frame(drawPen, deco.box[0], deco.box[1], deco.draw(drawPen))));
    });

    Object.entries(HEDGES).forEach(([type, hedge]) => PIECES.forEach((piece) => {
        const key = `ls-hedge-${type}-${piece.piece}`;
        const drawPen = pen(key);
        const { shape, content } = drawHedge(drawPen, type, hedge, piece);
        const cells = [shape.width / CELL_PX, shape.height / CELL_PX];
        stamps.push(stampOf(key, `${hedge.name}, ${piece.label}`, 'DECO', OUTDOOR, pieceSize(cells), cells, frame(drawPen, shape.width, shape.height, content)));
    }));

    Object.entries(WALLS).forEach(([type, wall]) => PIECES.forEach((piece) => {
        const key = `ls-wall-${type}-${piece.piece}`;
        const drawPen = pen(key);
        const { shape, content } = drawWall(drawPen, type, piece);
        const cells = [shape.width / CELL_PX, shape.height / CELL_PX];
        stamps.push(stampOf(key, `${wall.name}, ${piece.label}`, 'STRUCTURE', wall.mapTypes, pieceSize(cells), cells, frame(drawPen, shape.width, shape.height, content)));
    }));

    TOWERS.forEach((tower, i) => {
        const key = `ls-corner-${i + 1}`;
        const drawPen = pen(key);
        const shape = towerShape();
        const cells = [TOWER_BOX / CELL_PX, TOWER_BOX / CELL_PX];
        stamps.push(stampOf(key, tower.name, 'STRUCTURE', WALLS.town.mapTypes, pieceSize(cells), cells,
            frame(drawPen, TOWER_BOX, TOWER_BOX, wallBody(drawPen, 'town', shape) + tower.draw(drawPen, TOWER_C))));
    });

    TREES.forEach((tree) => {
        const key = `ls-tree-${tree.type}-${tree.n}`;
        const ratio = tree.box[1] / tree.box[0];
        stamps.push(stampOf(key, tree.name, 'DECO', [], tree.size, [tree.cells, Math.max(1, Math.round(tree.cells * ratio))], treeStamp(pen(key), tree.box, tree.crowns)));
    });

    FORESTS.forEach((forest, i) => {
        const key = `ls-forest-${i + 1}`;
        const drawPen = pen(key);
        const [width, height] = forest.box;
        let body;
        if (forest.rows) {
            body = orchard(drawPen, width, height, forest.rows);
        } else if (forest.reeds) {
            const crowns = placeCrowns(drawPen, forest.count, forest.mix, raggedEllipse(drawPen, width, height, 16), forest.gap);
            const reedTufts = Array.from({ length: 9 }, () => reeds(drawPen, drawPen.between(20, width - 20), drawPen.between(height * 0.7, height - 8))).join('');
            body = frame(drawPen, width, height, forestFloor(crowns, forest.floor[0], forest.floor[1]) + reedTufts + crowns.map(([kind, x, y, r]) => TREE_DRAW[kind](drawPen, x, y, r)).join(''));
        } else {
            body = forestStamp(drawPen, width, height, forest);
        }
        stamps.push(stampOf(key, forest.name, 'DECO', ['CITY', 'VILLAGE', 'RUIN', 'BATTLEMAP'], forest.size, [forest.cells, Math.max(1, Math.round((forest.cells * height) / width))], body));
    });

    if (stamps.length > MAX_STAMPS) throw new Error(`Zu viele Landschafts-Stempel: ${stamps.length} > ${MAX_STAMPS}`);
    return stamps;
}

export const landscapeStamps = buildStamps();
