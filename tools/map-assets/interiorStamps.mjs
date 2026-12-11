// Interior stamps in the style "Standard": furniture, equipment and small props of taverns, shops, temples and
// workshops, seen from above. Painted look: warm wood with plank seams and grain, thin dark ink outlines, soft drop
// shadows, small highlights, the glow of fire and candles (painting primitives: interiorPaint.mjs).
//
// Every element is a stamp of its own: a table comes without chairs, plates, mugs and candles are separate small
// stamps, and a bar counter is assembled from straight, corner and end pieces. Orientation rule: the front (where
// somebody sits or stands, the customer side of a counter) is the BOTTOM edge of the picture; the wall side is the
// TOP edge. The editor rotates and mirrors.
//
// Scale: PX pixels per meter. The size range is SIZE_RANGE times the real size of the picture; the footprint is chosen
// so that the editor places every stamp at the upper limit, so all interior stamps share one scale on the map.
// All randomness is seeded by the key: a new run writes the same files.
//
// Key contract: in-<thing>-<n>, n = 1, 2, 3 ... per thing; a thing contains no "-". frontend/src/slices/maps/usecase/
// interiorSets.js sorts these keys by shop type. New stamps of a thing get the next number; the numbers of the older
// stamps stay.

import { Pen, seedOf } from './handDrawnStamps.mjs';
import {
    blob, blurred, castShadow, CLAY, clip, cloth, CLOTH, dabs, dot, ell, embers, f, FIRE, fill, flame, FOOD, GLASS, glow,
    GOLD, GOLD_DARK, group, INK, LINE, linear, log, metal, METAL, mix, open, outline, outside, PAPER, poly, radial, ring, rr,
    shape, smooth, STONE, stoneBlock, STRAW, stroke, TAU, THIN, WATER, wood, WOOD, writing,
} from './interiorPaint.mjs';

const PX = 100;
const MAX_STAMPS = 220;
const SECTION = 'INTERIOR';
const MAP_TYPES = ['INTERIOR', 'BATTLEMAP'];
const SIZE_RANGE = [0.8, 1.2];
const CELL_METERS = 1.5;
/** Drop shadow per unit of lift (the height of the object above the floor, roughly). */
const SHADOW = { blurBase: 0.7, blur: 1.3, dx: 1.5, dy: 2.3, alpha: 0.5 };

const pt = ([x, y]) => `${f(x)} ${f(y)}`;
const polar = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const mid = ([ax, ay], [bx, by]) => [(ax + bx) / 2, (ay + by) / 2];
const toneOf = (color, light = 0.5, dark = 0.45) => ({ light: mix(color, '#ffffff', light), mid: color, dark: mix(color, '#000000', dark), grain: mix(color, '#000000', 0.6) });

// Small parts shared by furniture, shelves and props

function ball(pen, cx, cy, r, tone, width = THIN) {
    const gradient = radial(pen, [[0, tone.light], [0.55, tone.mid], [1, tone.dark]], { cx: 0.36, cy: 0.32, r: 0.72 });
    return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${gradient}"${width > 0 ? ` stroke="${INK}" stroke-width="${f(width)}"` : ''}/>`;
}

function post(pen, cx, cy, r, tone) {
    return ball(pen, cx, cy, r, tone) + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.5)}" fill="none" stroke="${tone.grain ?? tone.dark}" stroke-width="0.5" opacity="0.55"/>`;
}

function bottleTop(pen, cx, cy, r, color) {
    const tone = toneOf(color, 0.55, 0.5);
    return ball(pen, cx, cy, r, tone, 0.8)
        + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.52)}" fill="none" stroke="${tone.dark}" stroke-width="0.8"/>`
        + dot(cx, cy, r * 0.34, '#c79a68') + dot(cx - r * 0.45, cy - r * 0.45, r * 0.2, '#ffffff', 0.75);
}

function flask(pen, cx, cy, r, color) {
    const tone = toneOf(color, 0.7, 0.35);
    return ball(pen, cx, cy, r, tone, 0.8)
        + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.42)}" fill="${mix(color, '#ffffff', 0.35)}" stroke="${INK}" stroke-width="0.5"/>`
        + dot(cx, cy, r * 0.26, '#b98a58')
        + stroke(`M${f(cx - r * 0.75)} ${f(cy - r * 0.1)}A${f(r * 0.75)} ${f(r * 0.75)} 0 0 1 ${f(cx - r * 0.1)} ${f(cy - r * 0.75)}`, '#ffffff', r * 0.16, 0.7);
}

function jar(pen, cx, cy, r, tone = CLAY) {
    return ball(pen, cx, cy, r, tone, 0.9)
        + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.66)}" fill="none" stroke="${tone.light}" stroke-width="0.8" opacity="0.6"/>`
        + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.44)}" fill="${mix(tone.dark, '#000000', 0.45)}" stroke="${INK}" stroke-width="0.6"/>`;
}

function loaf(pen, cx, cy, rx, ry, angle = 0) {
    const gradient = radial(pen, [[0, '#f2c47a'], [0.6, FOOD.bread], [1, FOOD.crust]], { cx: 0.42, cy: 0.35, r: 0.7 });
    const cuts = [-0.45, 0, 0.45].map((k) => `M${f(cx + rx * k - ry * 0.35)} ${f(cy + ry * 0.55)}L${f(cx + rx * k + ry * 0.35)} ${f(cy - ry * 0.55)}`).join('');
    return group(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${gradient}" stroke="${INK}" stroke-width="0.8"/>`
        + stroke(cuts, '#f8dca0', 1.1, 0.95) + stroke(cuts, FOOD.crust, 0.4, 0.7), `rotate(${f(angle)} ${f(cx)} ${f(cy)})`);
}

function roundLoaf(pen, cx, cy, r) {
    const gradient = radial(pen, [[0, '#f2c47a'], [0.6, FOOD.bread], [1, FOOD.crust]], { cx: 0.4, cy: 0.35, r: 0.7 });
    const cut = `M${f(cx - r * 0.5)} ${f(cy)}H${f(cx + r * 0.5)}M${f(cx)} ${f(cy - r * 0.5)}V${f(cy + r * 0.5)}`;
    return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${gradient}" stroke="${INK}" stroke-width="0.8"/>` + stroke(cut, '#f8dca0', 1.1, 0.95);
}

/** Book standing on a shelf, seen from above: covers around the page block, the spine at the front. */
function bookUpright(x, y, w, h, color) {
    return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${color}" stroke="${INK}" stroke-width="0.6"/>`
        + `<rect x="${f(x + w * 0.3)}" y="${f(y + 1)}" width="${f(w * 0.4)}" height="${f(h * 0.55)}" fill="${PAPER.mid}" opacity="0.9"/>`
        + `<rect x="${f(x)}" y="${f(y + h - 4)}" width="${f(w)}" height="1.2" fill="${GOLD}" opacity="0.8"/>`
        + `<rect x="${f(x)}" y="${f(y)}" width="${f(w * 0.25)}" height="${f(h)}" fill="#ffffff" opacity="0.18"/>`;
}

/** Book lying flat: page block, cover with a darker spine and a small golden title plate. */
function bookFlat(pen, cx, cy, w, h, angle, color) {
    const x = cx - w / 2;
    const y = cy - h / 2;
    const tone = toneOf(color, 0.35, 0.4);
    return group(
        `<rect x="${f(x + 1.2)}" y="${f(y + 0.8)}" width="${f(w - 0.8)}" height="${f(h - 0.8)}" rx="0.8" fill="${PAPER.light}" stroke="${INK}" stroke-width="0.5"/>`
        + `<path d="${rr(x, y, w - 1, h - 1.2, 1.2)}" fill="${linear(pen, [[0, tone.light], [0.5, tone.mid], [1, tone.dark]])}" stroke="${INK}" stroke-width="0.7"/>`
        + `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(1.6, w * 0.14))}" height="${f(h - 1.2)}" fill="${tone.dark}" opacity="0.8"/>`
        + `<rect x="${f(x + w * 0.38)}" y="${f(y + h * 0.3)}" width="${f(w * 0.36)}" height="${f(h * 0.18)}" fill="${GOLD}" opacity="0.85"/>`,
        `rotate(${f(angle)} ${f(cx)} ${f(cy)})`,
    );
}

function apple(pen, cx, cy, r, color = FOOD.apple) {
    return ball(pen, cx, cy, r, toneOf(color, 0.45, 0.4), 0.6)
        + dot(cx + r * 0.1, cy - r * 0.05, r * 0.18, '#4a2e17')
        + `<ellipse cx="${f(cx + r * 0.45)}" cy="${f(cy - r * 0.3)}" rx="${f(r * 0.38)}" ry="${f(r * 0.18)}" fill="${FOOD.leaf}" transform="rotate(-30 ${f(cx + r * 0.45)} ${f(cy - r * 0.3)})"/>`;
}

function coin(pen, cx, cy, r, tone = METAL.gold) {
    return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r)}" ry="${f(r * 0.92)}" fill="${linear(pen, [[0, tone.light], [0.5, tone.mid], [1, tone.dark]])}" stroke="${mix(tone.dark, '#000000', 0.3)}" stroke-width="0.5"/>`
        + `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 0.62)}" ry="${f(r * 0.56)}" fill="none" stroke="${tone.dark}" stroke-width="0.35" opacity="0.8"/>`;
}

function candleTop(pen, cx, cy, r) {
    const wax = { light: '#fffaf0', mid: '#f1e5c6', dark: '#c9b58c' };
    const drips = ring(cx, cy, 5, r, r, pen.random() * TAU).map(([x, y]) => dot(x, y, r * 0.32, '#f6eed8')).join('');
    return drips + ball(pen, cx, cy, r, wax, 0.7) + dot(cx, cy, r * 0.22, '#3b2a1a');
}

/** Tankard from above: rim, beer with foam or an empty dark inside, handle to the right. */
function mugTop(pen, cx, cy, r, { kind = 'wood', full = true } = {}) {
    const body = kind === 'pewter' ? METAL.pewter : WOOD.oak;
    const handle = rr(cx + r * 0.7, cy - r * 0.28, r * 0.75, r * 0.56, r * 0.25);
    const inside = full
        ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.72)}" fill="${radial(pen, [[0, '#fffaf0'], [0.7, '#f1e2be'], [1, '#d4b27a']])}"/>`
            + [[-0.25, -0.2], [0.2, 0.15], [-0.05, 0.3], [0.3, -0.25]].map(([dx, dy]) => `<circle cx="${f(cx + dx * r)}" cy="${f(cy + dy * r)}" r="${f(r * 0.1)}" fill="none" stroke="#c9a66b" stroke-width="0.3"/>`).join('')
        : `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.72)}" fill="${radial(pen, [[0, '#4a3020'], [1, '#1d120b']], { cx: 0.6, cy: 0.62 })}"/>`;
    const band = kind === 'wood' ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.86)}" fill="none" stroke="${METAL.iron.mid}" stroke-width="${f(r * 0.16)}"/>` : '';
    return shape(handle, kind === 'pewter' ? METAL.pewter.mid : WOOD.walnut.mid, 0.6)
        + ball(pen, cx, cy, r, body, 0.7) + band + inside
        + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.72)}" fill="none" stroke="${INK}" stroke-width="0.45"/>`;
}

function plateTop(pen, cx, cy, r, tone = { light: '#ffffff', mid: '#efe8d8', dark: '#c3b79e' }) {
    return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${radial(pen, [[0, tone.light], [0.75, tone.mid], [1, tone.dark]], { cx: 0.4, cy: 0.38, r: 0.7 })}" stroke="${INK}" stroke-width="0.7"/>`
        + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.68)}" fill="none" stroke="${tone.dark}" stroke-width="0.6" opacity="0.7"/>`
        + `<circle cx="${f(cx + 0.5)}" cy="${f(cy + 0.5)}" r="${f(r * 0.68)}" fill="none" stroke="#ffffff" stroke-width="0.5" opacity="0.7"/>`;
}

function gem(pen, cx, cy, r, color) {
    const tone = toneOf(color, 0.65, 0.4);
    const outer = poly(ring(cx, cy, 6, r, r, -Math.PI / 2));
    const inner = poly(ring(cx, cy, 6, r * 0.5, r * 0.5, -Math.PI / 2));
    return `<path d="${outer}" fill="${linear(pen, [[0, tone.light], [0.5, tone.mid], [1, tone.dark]])}" stroke="${INK}" stroke-width="0.4"/>`
        + `<path d="${inner}" fill="${tone.light}" opacity="0.55"/>` + dot(cx - r * 0.3, cy - r * 0.35, r * 0.18, '#ffffff', 0.9);
}

/** Cushion: fabric with piping, a button in the middle and creases towards the corners. */
function cushion(pen, d, box, tone) {
    const [x, y, w, h] = box;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const creases = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => `M${f(cx + sx * 1.8)} ${f(cy + sy * 1.8)}L${f(cx + sx * w * 0.3)} ${f(cy + sy * h * 0.3)}`).join('');
    return cloth(pen, d, box, tone, { folds: 1, sheen: 0.1 })
        + clip(pen, d, stroke(creases, tone.dark, 1.3, 0.45) + stroke(d, tone.light, 1, 0.45, ' transform="translate(0.8 0.8)"'))
        + dot(cx, cy, 1.5, tone.dark) + dot(cx - 0.4, cy - 0.4, 0.6, tone.light, 0.9);
}

// Seating (front at the bottom: the back rest is at the top)

function chair(pen, tone, style, cushionTone = null) {
    const parts = [];
    if (style === 'round') {
        const seat = ell(25, 30, 21, 19.5);
        parts.push(wood(pen, seat, [4, 10.5, 42, 39], tone, { dir: 'y', planks: 3 }));
        if (cushionTone) parts.push(cushion(pen, ell(25, 32, 14, 12.5), [11, 19.5, 28, 25], cushionTone));
        const [a0, a1] = [Math.PI * 1.04, Math.PI * 1.96];
        const o0 = polar(25, 30, 24, a0);
        const o1 = polar(25, 30, 24, a1);
        const i0 = polar(25, 30, 18.6, a0);
        const i1 = polar(25, 30, 18.6, a1);
        parts.push(wood(pen, `M${pt(o0)}A24 24 0 0 1 ${pt(o1)}L${pt(i1)}A18.6 18.6 0 0 0 ${pt(i0)}Z`, [1, 6, 48, 24], tone, { dir: 'x', bevelSize: 1 }));
        parts.push(post(pen, ...mid(o0, i0), 3.4, tone), post(pen, ...mid(o1, i1), 3.4, tone));
        return parts.join('');
    }
    parts.push(shape(rr(3, 40, 9, 10, 2), tone.dark, THIN), shape(rr(38, 40, 9, 10, 2), tone.dark, THIN));
    parts.push(wood(pen, rr(4, 13, 42, 35, 6), [4, 13, 42, 35], tone, { dir: 'y', planks: 3 }));
    if (cushionTone) parts.push(cushion(pen, rr(9, 19, 32, 25, 6), [9, 19, 32, 25], cushionTone));
    if (style === 'curved') {
        parts.push(wood(pen, 'M1 17 Q25 -4 49 17 L48.5 22.5 Q25 5 1.5 22.5 Z', [1, 6, 48, 17], tone, { dir: 'x', bevelSize: 1 }));
        parts.push(post(pen, 4.5, 19.8, 4.2, tone), post(pen, 45.5, 19.8, 4.2, tone));
    } else if (style === 'ladder') {
        parts.push(wood(pen, rr(3, 7, 44, 9, 3), [3, 7, 44, 9], tone, { dir: 'x', bevelSize: 1 }));
        parts.push(post(pen, 6, 11.5, 4.6, tone), post(pen, 44, 11.5, 4.6, tone));
    } else {
        const back = 'M1 18 Q0 7 9 7 Q14 7 16 4 Q25 -3 34 4 Q36 7 41 7 Q50 7 49 18 L49 22.5 Q25 12 1 22.5 Z';
        parts.push(wood(pen, back, [0, 0, 50, 22], tone, { dir: 'x', bevelSize: 1 }));
        parts.push(stroke('M10 15 Q18 9 25 12 Q32 9 40 15', tone.grain, 0.8, 0.7) + stroke('M20 6 Q25 2 30 6', tone.light, 0.8, 0.6));
        parts.push(ball(pen, 4, 17, 3.6, METAL.gold, 0.8), ball(pen, 46, 17, 3.6, METAL.gold, 0.8), ball(pen, 25, 3.5, 2.6, METAL.gold, 0.8));
    }
    return parts.join('');
}

function stool(pen, tone, kind) {
    if (kind === 'square') return wood(pen, rr(1, 1, 34, 34, 5), [1, 1, 34, 34], tone, { dir: 'y', planks: 2 });
    if (kind === 'bar') {
        const legs = ring(22, 22, 4, 18.8, 18.8, Math.PI / 4).map(([x, y]) => post(pen, x, y, 2.6, tone)).join('');
        return `<path d="${ell(22, 22, 20.5)} ${ell(22, 22, 17)}" fill="${tone.dark}" fill-rule="evenodd" stroke="${INK}" stroke-width="${THIN}"/>`
            + legs
            + wood(pen, ell(22, 22, 15.5), [6.5, 6.5, 31, 31], tone, { dir: 'y', planks: 2 })
            + `<circle cx="22" cy="22" r="11.5" fill="none" stroke="${tone.grain}" stroke-width="0.6" opacity="0.5"/>`;
    }
    return wood(pen, ell(18, 18, 17), [1, 1, 34, 34], tone, { dir: 'y', planks: 3 })
        + `<circle cx="18" cy="18" r="13" fill="none" stroke="${tone.grain}" stroke-width="0.6" opacity="0.45"/>`;
}

function bench(pen, w, h, tone, back = false) {
    const top = back ? 11 : 0;
    const legs = [w * 0.08, w * 0.92 - 8].map((x) => wood(pen, rr(x, top - 2.5, 8, h - top + 5, 2), [x, top - 2.5, 8, h - top + 5], WOOD.walnut, { dir: 'y', line: THIN, bevelSize: 0.6, knots: 0 })).join('');
    const parts = [legs, wood(pen, rr(0, top, w, h - top, 3), [0, top, w, h - top], tone, { dir: 'x', planks: 2 })];
    if (back) {
        parts.push(wood(pen, rr(0, 0, w, 10, 3), [0, 0, w, 10], tone, { dir: 'x', bevelSize: 1 }));
        parts.push(...[5, w / 2, w - 5].map((x) => post(pen, x, 5, 4.4, tone)));
    }
    return parts.join('');
}

function armchair(pen, fabric, tone, studs = false) {
    const parts = [wood(pen, rr(1, 8, 78, 67, 10), [1, 8, 78, 67], tone, { dir: 'x' })];
    parts.push(cloth(pen, rr(16, 22, 48, 48, 8), [16, 22, 48, 48], fabric, { folds: 2 }));
    parts.push(dot(40, 46, 1.5, fabric.dark));
    [3, 61].forEach((x) => parts.push(cloth(pen, rr(x, 12, 16, 60, 8), [x, 12, 16, 60], fabric, { folds: 1 })));
    const back = 'M4 23 Q1 4 20 3 H60 Q79 4 76 23 Q60 16 40 16 Q20 16 4 23 Z';
    parts.push(cloth(pen, back, [2, 2, 76, 21], fabric, { dir: 'x', folds: 1 }));
    parts.push([[24, 10], [40, 9], [56, 10]].map(([x, y]) => dot(x, y, 1.3, fabric.dark)).join(''));
    if (studs) {
        const points = [...Array.from({ length: 9 }, (_, i) => [6 + i * 8.5, 5 + (i % 8 === 0 ? 6 : Math.abs(4 - i) * 0.6)]),
            ...Array.from({ length: 6 }, (_, i) => [5, 20 + i * 9]), ...Array.from({ length: 6 }, (_, i) => [75, 20 + i * 9])];
        parts.push(points.map(([x, y]) => dot(x, y, 0.9, GOLD) + dot(x - 0.3, y - 0.3, 0.35, '#fff8d0')).join(''));
    }
    return parts.join('');
}

function throne(pen, stoneSeat = false) {
    const frame = stoneSeat ? STONE.grey : WOOD.ebony;
    const seatTone = stoneSeat ? null : CLOTH.red;
    const parts = [];
    const base = rr(2, 12, 96, 84, 8);
    parts.push(stoneSeat ? stoneBlock(pen, base, [2, 12, 96, 84], frame, { line: LINE }) : wood(pen, base, [2, 12, 96, 84], frame, { dir: 'x' }));
    if (seatTone) {
        parts.push(cushion(pen, rr(22, 30, 56, 56, 8), [22, 30, 56, 56], seatTone));
        parts.push(outline(rr(24.5, 32.5, 51, 51, 6), 0.9, GOLD));
        parts.push([[25, 83], [75, 83]].map(([x, y]) => ball(pen, x, y, 2.4, METAL.gold, 0.5)).join(''));
    } else {
        parts.push(fur(pen, 50, 58, 30, 30, { light: '#c9b49a', mid: '#8f7a63', dark: '#5a4838' }));
    }
    [4, 76].forEach((x) => {
        const arm = rr(x, 18, 20, 74, 9);
        parts.push(stoneSeat ? stoneBlock(pen, arm, [x, 18, 20, 74], STONE.warm) : wood(pen, arm, [x, 18, 20, 74], WOOD.ebony, { dir: 'y' }));
        if (!stoneSeat) parts.push(outline(rr(x + 2.5, 20.5, 15, 69, 7), 0.8, GOLD, 0.9));
        parts.push(ball(pen, x + 10, 84, 7, stoneSeat ? STONE.warm : METAL.gold));
        if (!stoneSeat) parts.push(ring(x + 10, 84, 8, 4.3).map(([px, py]) => dot(px, py, 1.2, GOLD_DARK)).join(''));
    });
    const back = 'M6 26 L6 12 Q8 3 20 5 Q33 -5 50 3 Q67 -5 80 5 Q92 3 94 12 L94 26 Z';
    parts.push(stoneSeat ? stoneBlock(pen, back, [6, 0, 88, 26], STONE.grey, { line: LINE }) : wood(pen, back, [6, 0, 88, 26], frame, { dir: 'x' }));
    if (!stoneSeat) {
        parts.push(cloth(pen, 'M14 22 L14 13 Q20 9 30 11 Q40 5 50 9 Q60 5 70 11 Q80 9 86 13 L86 22 Z', [14, 5, 72, 17], CLOTH.red, { dir: 'x', folds: 1 }));
        parts.push(outline('M14 22 L14 13 Q20 9 30 11 Q40 5 50 9 Q60 5 70 11 Q80 9 86 13 L86 22', 0.9, GOLD));
        parts.push(ball(pen, 8, 10, 4.5, METAL.gold), ball(pen, 92, 10, 4.5, METAL.gold));
        parts.push(`<path d="M50 -1 L55 5 L50 11 L45 5 Z" fill="${GOLD}" stroke="${INK}" stroke-width="0.8"/>` + gem(pen, 50, 5, 2.4, GLASS.red));
    } else {
        parts.push(stroke('M20 18 L26 10 L32 18 M44 18 L50 9 L56 18 M68 18 L74 10 L80 18', STONE.grey.grain, 1, 0.7));
    }
    return parts.join('');
}

/** Fur: a soft shape with short strokes outwards from the middle. */
function fur(pen, cx, cy, rx, ry, tone) {
    const d = blob(pen, cx, cy, rx, ry, 16, 0.14);
    const strokes = Array.from({ length: Math.round(rx * ry / 6) }, () => {
        const a = pen.random() * TAU;
        const k = Math.sqrt(pen.random());
        const x = cx + Math.cos(a) * rx * k;
        const y = cy + Math.sin(a) * ry * k;
        const l = pen.between(2, 4);
        return `M${f(x)} ${f(y)}l${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}`;
    });
    const half = Math.floor(strokes.length / 2);
    return `<path d="${d}" fill="${radial(pen, [[0, tone.light], [0.7, tone.mid], [1, tone.dark]])}" stroke="${INK}" stroke-width="${THIN}"/>`
        + clip(pen, d, stroke(strokes.slice(0, half).join(''), tone.dark, 0.8, 0.55) + stroke(strokes.slice(half).join(''), tone.light, 0.7, 0.55));
}

function divan(pen, fabric, accent) {
    const parts = [wood(pen, rr(0, 8, 180, 66, 8), [0, 8, 180, 66], WOOD.walnut, { dir: 'x' })];
    parts.push(cloth(pen, rr(7, 15, 166, 52, 8), [7, 15, 166, 52], fabric, { dir: 'x', folds: 3 }));
    parts.push(cloth(pen, rr(0, 0, 180, 18, 9), [0, 0, 180, 18], fabric, { dir: 'x', folds: 1 }));
    [[4, 10], [156, 10]].forEach(([x, y]) => {
        parts.push(cloth(pen, rr(x, y, 20, 60, 10), [x, y, 20, 60], accent, { folds: 0 }));
        parts.push(stroke(`M${x + 3} ${y + 15}H${x + 17}M${x + 3} ${y + 30}H${x + 17}M${x + 3} ${y + 45}H${x + 17}`, accent.dark, 1, 0.6));
    });
    [[52, 38, -12, CLOTH.ochre], [118, 36, 10, accent]].forEach(([x, y, a, tone]) => {
        parts.push(group(cushion(pen, rr(x - 13, y - 13, 26, 26, 6), [x - 13, y - 13, 26, 26], tone), `rotate(${a} ${x} ${y})`));
    });
    parts.push([[2, 72], [178, 72], [2, 10], [178, 10]].map(([x, y]) => dot(x, y, 2, GOLD) + stroke(`M${x} ${y}v3`, GOLD_DARK, 0.8)).join(''));
    return parts.join('');
}

// Tables

/** Cloth runner over a table; the part beyond the table edge hangs down and gets darker. */
function runner(pen, x, y, w, h, tone, dir, tableShape) {
    const d = rr(x, y, w, h, 1);
    const parts = [cloth(pen, d, [x, y, w, h], tone, { dir, folds: 1, sheen: 0.08 })];
    const inset = 2.4;
    const borders = dir === 'y'
        ? `M${f(x + inset)} ${f(y)}V${f(y + h)}M${f(x + w - inset)} ${f(y)}V${f(y + h)}`
        : `M${f(x)} ${f(y + inset)}H${f(x + w)}M${f(x)} ${f(y + h - inset)}H${f(x + w)}`;
    parts.push(stroke(borders, GOLD, 0.9, 0.9));
    const length = dir === 'y' ? h : w;
    const count = Math.floor(length / 13);
    const motifs = Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        const [mx, my] = dir === 'y' ? [x + w / 2, y + h * t] : [x + w * t, y + h / 2];
        return `M${f(mx)} ${f(my - 2.6)}L${f(mx + 2.6)} ${f(my)}L${f(mx)} ${f(my + 2.6)}L${f(mx - 2.6)} ${f(my)}Z`;
    }).join('');
    parts.push(`<path d="${motifs}" fill="none" stroke="${GOLD}" stroke-width="0.7" opacity="0.85"/>`);
    parts.push(outside(pen, tableShape, fill(d, '#000', 0.3)));
    const fringe = [];
    const across = dir === 'y' ? w : h;
    for (let k = 1.2; k < across - 0.5; k += 2) {
        fringe.push(dir === 'y'
            ? `M${f(x + k)} ${f(y)}v-2.6M${f(x + k)} ${f(y + h)}v2.6`
            : `M${f(x)} ${f(y + k)}h-2.6M${f(x + w)} ${f(y + k)}h2.6`);
    }
    parts.push(stroke(fringe.join(''), GOLD, 0.6, 0.9));
    return parts.join('');
}

/** Tablecloth over a round or oval table: wavy draped edge, folds where it hangs, lace border. */
function drapedOval(pen, cx, cy, rx, ry, tone) {
    const count = Math.round((rx + ry) / 4) * 2;
    const edge = ring(cx, cy, count, 1, 1).map(([ux, uy], i) => {
        const extra = i % 2 ? 3.6 : 6.4;
        return [cx + (ux - cx) * (rx + extra), cy + (uy - cy) * (ry + extra)];
    });
    const d = smooth(edge);
    const table = ell(cx, cy, rx, ry);
    const folds = ring(cx, cy, count, 1, 1).filter((_, i) => i % 2 === 1).map(([ux, uy]) => {
        const dx = ux - cx;
        const dy = uy - cy;
        return `M${f(cx + dx * (rx - 1))} ${f(cy + dy * (ry - 1))}L${f(cx + dx * (rx + 3.4))} ${f(cy + dy * (ry + 3.4))}`;
    }).join('');
    return cloth(pen, d, [cx - rx - 6, cy - ry - 6, 2 * rx + 12, 2 * ry + 12], tone, { folds: 0, sheen: 0.06 })
        + outside(pen, table, fill(d, '#3a2a1a', 0.16))
        + clip(pen, d, stroke(folds, tone.dark, 1.4, 0.4))
        + outline(table, 0.8, tone.dark, 0.6)
        + `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx + 2.6)}" ry="${f(ry + 2.6)}" fill="none" stroke="#a3242a" stroke-width="1.1" opacity="0.75"/>`
        + `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx + 4.2)}" ry="${f(ry + 4.2)}" fill="none" stroke="${tone.dark}" stroke-width="0.9" stroke-dasharray="1.2 1.6" opacity="0.8"/>`
        + `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx * 0.55)}" ry="${f(ry * 0.55)}" fill="none" stroke="${tone.dark}" stroke-width="0.7" stroke-dasharray="2 2" opacity="0.45"/>`;
}

function roundTable(pen, r, tone, { runnerTone = null, cross = false, tablecloth = null } = {}) {
    const m = runnerTone ? 7 : tablecloth ? 7 : 0;
    const c = r + m;
    const top = ell(c, c, r);
    if (tablecloth) return drapedOval(pen, c, c, r, r, tablecloth);
    const parts = [wood(pen, top, [c - r, c - r, 2 * r, 2 * r], tone, { dir: 'y', planks: Math.max(3, Math.round(r / 12)) })];
    parts.push(`<circle cx="${f(c)}" cy="${f(c)}" r="${f(r - 4)}" fill="none" stroke="${tone.dark}" stroke-width="0.9" opacity="0.45"/>`);
    if (runnerTone) {
        parts.push(runner(pen, c - 11, 0, 22, 2 * c, runnerTone, 'y', top));
        if (cross) parts.push(runner(pen, 0, c - 11, 2 * c, 22, runnerTone, 'x', top));
    }
    return parts.join('');
}

function ovalTable(pen, rx, ry, tone, { runnerTone = null, tablecloth = null } = {}) {
    const m = runnerTone || tablecloth ? 7 : 0;
    const [cx, cy] = [rx + m, ry + (tablecloth ? m : 0)];
    const top = ell(cx, cy, rx, ry);
    if (tablecloth) return drapedOval(pen, cx, cy, rx, ry, tablecloth);
    const parts = [wood(pen, top, [cx - rx, cy - ry, 2 * rx, 2 * ry], tone, { dir: 'x', planks: Math.max(3, Math.round(ry / 12)) })];
    parts.push(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx - 4)}" ry="${f(ry - 4)}" fill="none" stroke="${tone.dark}" stroke-width="0.9" opacity="0.45"/>`);
    if (runnerTone) parts.push(runner(pen, 0, cy - 12, 2 * cx, 24, runnerTone, 'x', top));
    return parts.join('');
}

function longTable(pen, w, h, tone, { runnerTone = null, tablecloth = null, trestle = false, check = false } = {}) {
    const mx = runnerTone || tablecloth ? 7 : 0;
    const my = tablecloth ? 7 : trestle ? 6 : 0;
    const top = rr(mx, my, w, h, 3);
    const parts = [];
    if (trestle) {
        [mx + 14, mx + w - 22].forEach((x) => parts.push(wood(pen, rr(x, 0, 8, h + 12, 2), [x, 0, 8, h + 12], WOOD.walnut, { dir: 'y', line: THIN, knots: 0 })));
    }
    if (tablecloth) {
        const d = rr(mx - 6, my - 6, w + 12, h + 12, 5);
        const tone2 = tablecloth;
        let extra = '';
        if (check) {
            const id = pen.id('p');
            pen.defs.push(`<pattern id="${id}" patternUnits="userSpaceOnUse" width="10" height="10"><rect width="10" height="10" fill="#f6eedd"/><rect width="5" height="10" fill="#b8392e" opacity="0.7"/><rect width="10" height="5" fill="#b8392e" opacity="0.7"/></pattern>`);
            extra = fill(d, `url(#${id})`, 0.85);
        }
        const hems = [];
        for (let x = mx + 8; x < mx + w - 4; x += 11) hems.push(`M${f(x)} ${f(my - 1)}v-4.6M${f(x + 4)} ${f(my + h + 1)}v4.6`);
        for (let y = my + 8; y < my + h - 4; y += 11) hems.push(`M${f(mx - 1)} ${f(y)}h-4.6M${f(mx + w + 1)} ${f(y + 4)}h4.6`);
        parts.push(cloth(pen, d, [mx - 6, my - 6, w + 12, h + 12], tone2, { folds: 0, sheen: 0.05, extra }));
        parts.push(outside(pen, top, fill(d, '#3a2a1a', 0.16)));
        parts.push(stroke(hems.join(''), tone2.dark, 1.3, 0.5));
        if (!check) parts.push(outline(rr(mx - 3.4, my - 3.4, w + 6.8, h + 6.8, 4), 1.1, '#a3242a', 0.75) + outline(rr(mx + 6, my + 6, w - 12, h - 12, 2), 0.8, tone2.dark, 0.6));
        parts.push(outline(top, 0.8, tone2.dark, 0.6));
        parts.push(stroke([[mx - 6, my - 6], [mx + w + 6, my - 6], [mx + w + 6, my + h + 6], [mx - 6, my + h + 6]].map(([x, y]) => `M${f(x)} ${f(y)}L${f(x + Math.sign(mx + w / 2 - x) * 6)} ${f(y + Math.sign(my + h / 2 - y) * 6)}`).join(''), tone2.dark, 1, 0.5));
        return parts.join('');
    }
    parts.push(wood(pen, top, [mx, my, w, h], tone, { dir: 'x', planks: Math.max(2, Math.round(h / 22)) }));
    [mx, mx + w - 9].forEach((x) => parts.push(wood(pen, rr(x, my, 9, h, 3), [x, my, 9, h], tone, { dir: 'y', line: THIN, knots: 0 })));
    parts.push(outline(top, LINE));
    if (runnerTone) parts.push(runner(pen, 0, my + h / 2 - 12, w + 2 * mx, 24, runnerTone, 'x', top));
    return parts.join('');
}

// Bar counter: depth 0.6 m, a lower ledge (barkeeper side) at the top, the counter top with the front moulding below.
// Pieces join at their ends: no ink line there, and the picture has no margin on the joining sides.

const BAR_DEPTH = 60;
const BAR_LEDGE = 16;

function counterStraight(pen, w, tone, { taps = false, flap = false } = {}) {
    const ledgeTone = WOOD.walnut;
    const parts = [wood(pen, rr(0, 0, w, BAR_LEDGE + 1), [0, 0, w, BAR_LEDGE + 1], ledgeTone, { dir: 'x', line: 0, bevelSize: 0.6, knots: 0 })];
    parts.push(wood(pen, rr(0, BAR_LEDGE, w, BAR_DEPTH - BAR_LEDGE), [0, BAR_LEDGE, w, BAR_DEPTH - BAR_LEDGE], tone, { dir: 'x', planks: 3, line: 0 }));
    parts.push(stroke(`M0 ${BAR_DEPTH - 3.5}H${w}`, tone.light, 1, 0.5) + stroke(`M0 ${BAR_DEPTH - 1.6}H${w}`, tone.grain, 0.8, 0.6));
    parts.push(stroke(`M0 ${BAR_LEDGE + 1.5}H${w}`, '#000', 1.6, 0.25));
    parts.push(outline(`M0 0H${w}M0 ${BAR_LEDGE}H${w}M0 ${BAR_DEPTH}H${w}`, LINE));
    parts.push(stroke(`M0.4 0V${BAR_DEPTH}M${w - 0.4} 0V${BAR_DEPTH}`, tone.grain, 0.8, 0.6));
    if (taps) {
        parts.push(metal(pen, rr(w * 0.2, BAR_LEDGE + 3, w * 0.6, 10, 2), METAL.iron, { line: 0.8 }));
        const grille = Array.from({ length: Math.floor(w * 0.6 / 3) }, (_, i) => `M${f(w * 0.2 + 2 + i * 3)} ${BAR_LEDGE + 5}v6`).join('');
        parts.push(stroke(grille, METAL.iron.dark, 0.8, 0.9));
        [w * 0.35, w * 0.65].forEach((x) => {
            parts.push(metal(pen, rr(x - 1.6, 4, 3.2, BAR_LEDGE + 4), METAL.brass, { line: 0.7 }));
            parts.push(ball(pen, x, BAR_LEDGE + 7, 4.2, METAL.brass, 0.8));
            parts.push(ball(pen, x, 5, 3, WOOD.ebony, 0.8));
        });
    }
    if (flap) {
        const [a, b] = [w * 0.3, w * 0.72];
        parts.push(stroke(`M${f(a)} ${BAR_LEDGE}V${BAR_DEPTH}M${f(b)} ${BAR_LEDGE}V${BAR_DEPTH}`, INK, 1.1));
        [BAR_LEDGE + 8, BAR_DEPTH - 9].forEach((y) => parts.push(metal(pen, rr(b - 4, y - 2, 8, 4, 1), METAL.iron, { line: 0.6 })));
        parts.push(`<circle cx="${f(a + 5)}" cy="${(BAR_LEDGE + BAR_DEPTH) / 2}" r="2.6" fill="none" stroke="${METAL.iron.dark}" stroke-width="1.1"/>`);
    }
    return parts.join('');
}

function counterCorner(pen, tone) {
    const s = BAR_DEPTH;
    const l = BAR_LEDGE;
    const slab = `M${l} 0H${s}V${s - 14}A14 14 0 0 1 ${s - 14} ${s}H0V${l}H${l}Z`;
    const parts = [wood(pen, rr(0, 0, l + 1, l + 1), [0, 0, l + 1, l + 1], WOOD.walnut, { dir: 'x', line: 0, bevelSize: 0.6, knots: 0 })];
    const below = wood(pen, poly([[0, l], [l, l], [s, s], [0, s]]), [0, l, s, s - l], tone, { dir: 'x', planks: 3, line: 0, bevelSize: 0 });
    const above = wood(pen, poly([[l, 0], [s, 0], [s, s], [l, l]]), [l, 0, s - l, s], tone, { dir: 'y', planks: 3, line: 0, bevelSize: 0 });
    parts.push(clip(pen, slab, below + above + stroke(`M${l} ${l}L${s} ${s}`, tone.grain, 0.9, 0.8)
        + stroke(`M0 ${s - 3.5}H${s - 14}A10.5 10.5 0 0 0 ${s - 3.5} ${s - 14}V0`, tone.light, 1, 0.5)));
    parts.push(stroke(`M0 ${l + 1.5}H${l + 1.5}V0`, '#000', 1.6, 0.25));
    parts.push(outline(`M0 0H${l}V${l}H0M${l} 0H${s}M0 ${s}H${s - 14}A14 14 0 0 0 ${s} ${s - 14}V0`, LINE));
    return parts.join('');
}

function counterEnd(pen, tone) {
    const l = BAR_LEDGE;
    const r = (BAR_DEPTH - l) / 2;
    const slab = `M0 ${l}H18A${r} ${r} 0 0 1 18 ${BAR_DEPTH}H0Z`;
    const ledge = `M0 0H12A6 6 0 0 1 18 6V${l + 1}H0Z`;
    return wood(pen, ledge, [0, 0, 18, l + 1], WOOD.walnut, { dir: 'x', line: 0, bevelSize: 0.6, knots: 0 })
        + wood(pen, slab, [0, l, 18 + r, BAR_DEPTH - l], tone, { dir: 'x', planks: 3, line: 0 })
        + stroke(`M0 ${BAR_DEPTH - 3.5}H18A${r - 3.5} ${r - 3.5} 0 0 0 18 ${l + 3.5}`, tone.light, 1, 0.5)
        + stroke(`M0 ${l + 1.5}H18`, '#000', 1.6, 0.25)
        + outline(`M0 0H12A6 6 0 0 1 18 6V${l}M0 ${l}H18A${r} ${r} 0 0 1 18 ${BAR_DEPTH}H0`, LINE)
        + stroke(`M0.4 0V${BAR_DEPTH}`, tone.grain, 0.8, 0.6);
}

// Storage

/** Standing barrel from above: staves, iron hoop, the lid with planks (or open with water or apples). */
function barrel(pen, r, tone, { content = 'lid', hoop = METAL.iron } = {}) {
    const c = r;
    const staves = ring(c, c, 18, 1, 1).map(([ux, uy]) => `M${f(c + (ux - c) * (r - 6.5))} ${f(c + (uy - c) * (r - 6.5))}L${f(c + (ux - c) * r)} ${f(c + (uy - c) * r)}`).join('');
    const parts = [`<circle cx="${c}" cy="${c}" r="${r}" fill="${radial(pen, [[0, tone.light], [0.75, tone.mid], [1, tone.dark]], { cx: 0.4, cy: 0.38, r: 0.62 })}"/>`];
    parts.push(stroke(staves, tone.grain, 0.8, 0.65));
    parts.push(`<circle cx="${c}" cy="${c}" r="${f(r - 1.8)}" fill="none" stroke="${hoop.dark}" stroke-width="3"/>`);
    parts.push(stroke(`M${pt(polar(c, c, r - 1.8, Math.PI * 1.05))}A${f(r - 1.8)} ${f(r - 1.8)} 0 0 1 ${pt(polar(c, c, r - 1.8, Math.PI * 1.45))}`, hoop.light, 1, 0.85));
    const inner = ell(c, c, r - 6.5);
    if (content === 'lid') {
        parts.push(wood(pen, inner, [c - r + 6.5, c - r + 6.5, 2 * r - 13, 2 * r - 13], { ...tone, light: mix(tone.light, '#ffffff', 0.1) }, { dir: 'y', planks: 4, line: 0.9, bevelSize: 0, knots: 0 }));
        parts.push(clip(pen, inner, `<path d="${inner}" transform="translate(1.2 1.2)" fill="none" stroke="#000" stroke-width="2" opacity="0.3"/>`));
        parts.push(dot(c + r * 0.36, c + r * 0.12, 2.3, tone.grain) + dot(c + r * 0.36, c + r * 0.12, 1.3, tone.light));
    } else if (content === 'water') {
        parts.push(`<path d="${inner}" fill="${radial(pen, [[0, WATER.light], [0.6, WATER.mid], [1, WATER.dark]], { cx: 0.45, cy: 0.42 })}" stroke="${INK}" stroke-width="0.9"/>`);
        parts.push(`<ellipse cx="${f(c - r * 0.22)}" cy="${f(c - r * 0.25)}" rx="${f(r * 0.28)}" ry="${f(r * 0.12)}" fill="#ffffff" opacity="0.35" transform="rotate(-30 ${f(c - r * 0.22)} ${f(c - r * 0.25)})"/>`);
        parts.push(`<circle cx="${f(c + 3)}" cy="${f(c + 2)}" r="${f(r * 0.3)}" fill="none" stroke="#ffffff" stroke-width="0.6" opacity="0.4"/>`);
    } else {
        parts.push(`<path d="${inner}" fill="#2b1a0f" stroke="${INK}" stroke-width="0.9"/>`);
        const apples = [];
        for (let i = 0; i < 9; ++i) {
            const [ax, ay] = polar(c, c, (r - 12) * Math.sqrt((i + 0.5) / 9), i * 2.4);
            apples.push(apple(pen, ax, ay, 4.6, i % 3 === 0 ? FOOD.appleGreen : FOOD.apple));
        }
        parts.push(clip(pen, inner, apples.join('')));
    }
    parts.push(`<circle cx="${c}" cy="${c}" r="${f(r - 6.5)}" fill="none" stroke="${INK}" stroke-width="0.8" opacity="0.8"/>`);
    parts.push(`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${INK}" stroke-width="${LINE}"/>`);
    return parts.join('');
}

/** Barrel lying along x (0.96 x 0.62 m); tap at the right end. */
function lyingBarrel(pen, tone, { hoop = METAL.iron, tap = true, chocks = true } = {}) {
    const body = 'M6 7 Q46 -3 86 7 Q90 31 86 55 Q46 65 6 55 Q2 31 6 7 Z';
    const yTop = (x) => {
        const t = (x - 6) / 80;
        return (1 - t) ** 2 * 7 + 2 * t * (1 - t) * -3 + t * t * 7;
    };
    const parts = [];
    if (chocks) [[14, -1], [66, -1], [14, 57], [66, 57]].forEach(([x, y]) => parts.push(shape(rr(x, y, 12, 6, 1.5), WOOD.walnut.mid, THIN)));
    parts.push(`<path d="${body}" fill="${linear(pen, [[0, tone.dark], [0.28, tone.light], [0.55, tone.mid], [1, tone.dark]], [0, 0, 0, 1])}"/>`);
    const staves = [1, 2, 3, 4, 5].map((k) => {
        const t = k / 6;
        return `M6 ${f(7 + 48 * t)} Q46 ${f(-3 + 68 * t)} 86 ${f(7 + 48 * t)}`;
    }).join('');
    const hoops = [15, 26, 66, 77].map((x) => `M${x} ${f(yTop(x) + 0.5)}L${x} ${f(62 - yTop(x) - 0.5)}`).join('');
    parts.push(clip(pen, body, stroke(staves, tone.grain, 0.8, 0.6)
        + dabs(pen, [6, 2, 80, 58], tone.light, 20, { length: 8, angle: 0, opacity: 0.18 })
        + stroke(hoops, hoop.dark, 3.2) + stroke(hoops, hoop.light, 0.9, 0.7, ' transform="translate(-0.9 0)"')));
    parts.push(outline(body, LINE));
    if (tap) {
        parts.push(metal(pen, rr(85, 27.5, 10, 7, 2), METAL.brass, { line: 0.8 }));
        parts.push(metal(pen, rr(89, 22, 3.4, 18, 1.5), METAL.brass, { line: 0.7 }));
    }
    return parts.join('');
}

function barrelRack(pen) {
    const parts = [];
    [18, 80].forEach((y) => parts.push(wood(pen, rr(0, y, 196, 11, 2), [0, y, 196, 11], WOOD.walnut, { dir: 'x', line: THIN })));
    [0, 64, 128].forEach((x) => parts.push(group(lyingBarrel(pen, WOOD.oak, { chocks: false }), `translate(${x + 64} 4) rotate(90)`)));
    [[2, 2], [186, 2], [2, 98], [186, 98]].forEach(([x, y]) => parts.push(post(pen, x + 4, y + 4, 4.5, WOOD.walnut)));
    return parts.join('');
}

/** Crate from above; content: null (closed lid with a brace) or 'apples', 'bottles', 'straw'. */
function crate(pen, s, tone, content = null) {
    const parts = [];
    const b = 6;
    if (!content) {
        parts.push(wood(pen, rr(0, 0, s, s, 2), [0, 0, s, s], tone, { dir: 'x', planks: 4 }));
        parts.push(wood(pen, poly([[b, s - b - 6], [s - b - 6, b], [s - b, b + 6], [b + 6, s - b]]), [b, b, s - 2 * b, s - 2 * b], tone, { dir: 'x', line: THIN, bevelSize: 0.8, knots: 0 }));
    } else {
        parts.push(`<path d="${rr(0, 0, s, s, 2)}" fill="#3a2416"/>`);
        const inner = rr(b, b, s - 2 * b, s - 2 * b, 1);
        let goods = '';
        if (content === 'apples') {
            for (let i = 0; i < 12; ++i) goods += apple(pen, b + 4 + pen.random() * (s - 2 * b - 8), b + 4 + pen.random() * (s - 2 * b - 8), pen.between(4.2, 5.2), pen.random() < 0.3 ? FOOD.appleGreen : FOOD.apple);
        } else {
            goods += strawBed(pen, [b, b, s - 2 * b, s - 2 * b], 40);
            if (content === 'bottles') {
                [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]].forEach(([u, v], i) => { goods += bottleTop(pen, b + (s - 2 * b) * u, b + (s - 2 * b) * v, 5.4, i % 2 ? GLASS.green : GLASS.brown); });
            }
        }
        parts.push(clip(pen, inner, `<path d="${inner}" fill="${radial(pen, [[0, '#6a4a2e'], [1, '#2a180c']])}"/>` + goods
            + `<path d="${inner}" transform="translate(-2 -2)" fill="none" stroke="#000" stroke-width="5" opacity="0.35"/>`));
    }
    const strips = [[0, 0, s, b, 'x'], [0, s - b, s, b, 'x'], [0, b, b, s - 2 * b, 'y'], [s - b, b, b, s - 2 * b, 'y']];
    strips.forEach(([x, y, w, h, dir]) => parts.push(wood(pen, rr(x, y, w, h, 1), [x, y, w, h], tone, { dir, line: THIN, bevelSize: 0.7, knots: 0 })));
    parts.push([[3, 3], [s - 3, 3], [3, s - 3], [s - 3, s - 3]].map(([x, y]) => dot(x, y, 0.9, INK)).join(''));
    parts.push(outline(rr(0, 0, s, s, 2), LINE));
    return parts.join('');
}

/** Loose straw: many short yellow strokes. */
function strawBed(pen, [x, y, w, h], count, tone = STRAW) {
    const lines = (color, n, width, opacity) => stroke(Array.from({ length: n }, () => {
        const px = x + pen.random() * w;
        const py = y + pen.random() * h;
        const a = pen.random() * Math.PI;
        const l = pen.between(3, 7);
        return `M${f(px)} ${f(py)}l${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}`;
    }).join(''), color, width, opacity);
    return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${tone.mid}"/>`
        + lines(tone.dark, count, 0.9, 0.8) + lines(tone.light, count, 0.8, 0.9);
}

/** Burlap texture: fine weave lines. */
function weave(pen, [x, y, w, h], color, opacity = 0.14) {
    const rows = [];
    for (let k = y; k < y + h; k += 2.2) rows.push(`M${f(x)} ${f(k)}H${f(x + w)}`);
    for (let k = x; k < x + w; k += 2.2) rows.push(`M${f(k)} ${f(y)}V${f(y + h)}`);
    return stroke(rows.join(''), color, 0.5, opacity);
}

/** Sack lying along x with the tied neck at the right (0.82 x 0.5 m). */
function lyingSack(pen, tone, { mark = null, dust = false } = {}) {
    const body = smooth([[8, 10], [30, 3], [52, 4], [66, 12], [70, 25], [66, 38], [52, 46], [30, 47], [8, 40], [3, 25]]);
    const neck = smooth([[66, 17], [74, 14], [81, 18], [79, 25], [81, 32], [74, 36], [66, 33]]);
    const folds = [[64, 14, 40, 10], [66, 22, 38, 22], [65, 32, 42, 42], [64, 38, 48, 46]].map(([ax, ay, bx, by]) => `M${ax} ${ay}Q${f((ax + bx) / 2)} ${f((ay + by) / 2 + pen.jitter(3))} ${bx} ${by}`).join('');
    const parts = [cloth(pen, neck, [66, 14, 15, 22], tone, { dir: 'x', folds: 2, sheen: 0 })];
    parts.push(cloth(pen, body, [3, 3, 67, 44], tone, { dir: 'x', folds: 0, extra: weave(pen, [0, 0, 72, 50], tone.dark) }));
    parts.push(clip(pen, body, stroke(folds, tone.dark, 1.6, 0.4)
        + (mark ? `<g opacity="0.55">${outline(ell(32, 25, 9, 8), 1.2, mark)}${stroke('M32 19V31M27 23L32 27L37 23', mark, 1.1)}</g>` : '')));
    parts.push(stroke('M66.5 15 Q64 25 66.5 35', '#7a5a33', 2.4) + stroke('M66.5 15 Q64 25 66.5 35', '#b89062', 1, 0.8));
    parts.push(stroke('M66 33 Q60 40 63 45', '#7a5a33', 1.4));
    if (dust) parts.push(blurred(pen, dot(58, 30, 6, '#ffffff', 0.55) + dot(48, 36, 4, '#ffffff', 0.4), 2));
    return parts.join('');
}

/** Sack standing open, seen from above: rolled rim, content inside (0.6 m). */
function openSack(pen, tone, content) {
    const body = blob(pen, 30, 30, 28, 27, 11, 0.06);
    const parts = [cloth(pen, body, [2, 3, 56, 54], tone, { folds: 0, extra: weave(pen, [0, 0, 60, 60], tone.dark) })];
    const rim = ell(30, 30, 21, 20);
    parts.push(`<path d="${rim}" fill="none" stroke="${tone.light}" stroke-width="6"/>`);
    parts.push(stroke(ring(30, 30, 14, 21, 20).map(([x, y]) => `M${f(x)} ${f(y)}l${f((x - 30) * 0.12)} ${f((y - 30) * 0.12)}`).join(''), tone.dark, 0.9, 0.6));
    parts.push(outline(ell(30, 30, 24, 23), 0.7, tone.dark, 0.7));
    const inner = ell(30, 30, 17.5, 16.5);
    let goods;
    if (content === 'grain') {
        goods = `<path d="${inner}" fill="${radial(pen, [[0, '#f1d58b'], [0.7, '#d3a955'], [1, '#8a6427']])}"/>`
            + stroke(Array.from({ length: 70 }, () => `M${f(14 + pen.random() * 32)} ${f(14 + pen.random() * 32)}l1 0.6`).join(''), '#8f6a2a', 1, 0.7);
    } else if (content === 'flour') {
        goods = `<path d="${inner}" fill="${radial(pen, [[0, '#ffffff'], [0.7, '#f1ebdd'], [1, '#bdb29a']])}"/>`;
    } else {
        goods = `<path d="${inner}" fill="#3a2614"/>` + Array.from({ length: 11 }, (_, i) => {
            const [px, py] = polar(30, 30, 12 * Math.sqrt((i + 0.5) / 11), i * 2.4);
            return `<path d="${blob(pen, px, py, 5, 3.8, 7, 0.15, pen.random() * 3)}" fill="${radial(pen, [[0, '#d9b47c'], [1, '#93683b']], { cx: 0.4, cy: 0.35 })}" stroke="${INK}" stroke-width="0.6"/>`;
        }).join('');
    }
    parts.push(clip(pen, inner, goods + `<path d="${inner}" transform="translate(2 2)" fill="none" stroke="#000" stroke-width="4" opacity="0.3"/>`));
    parts.push(outline(inner, 0.9));
    return parts.join('');
}

function sackPile(pen) {
    const items = [[0, 30, -8, CLOTH.burlap], [34, 34, 14, CLOTH.linen], [14, 4, 4, CLOTH.burlap]];
    return items.map(([x, y, a, t], i) => {
        const shadowSack = i > 0 ? castShadow(pen, `M${x + 8} ${y + 10}h60v32h-60z`, { dx: 1, dy: 2, blur: 3, opacity: 0.3 }) : '';
        return shadowSack + group(lyingSack(pen, t, { mark: i === 1 ? '#8a3a2a' : null }), `translate(${x} ${y}) rotate(${a} 40 25)`);
    }).join('');
}

/** Chest from above (0.9 x 0.56 m): domed lid with planks, iron or gold bands, a lock plate at the front. */
function chest(pen, tone, band, ornate = false) {
    const lid = rr(0, 0, 90, 56, 4);
    const parts = [wood(pen, lid, [0, 0, 90, 56], tone, { dir: 'x', planks: 3 })];
    parts.push(clip(pen, lid, `<rect x="0" y="0" width="90" height="56" fill="${linear(pen, [[0, '#000', 0.25], [0.35, '#fff', 0.18], [0.6, '#fff', 0], [1, '#000', 0.3]], [0, 0, 0, 1])}"/>`));
    [12, 71].forEach((x) => {
        parts.push(metal(pen, rr(x, -1, 7, 58, 1), band, { line: 0.9 }));
        parts.push([8, 28, 48].map((y) => dot(x + 3.5, y, 1.1, band.dark) + dot(x + 3.2, y - 0.3, 0.45, band.light)).join(''));
    });
    if (ornate) {
        const curls = 'M30 28 C30 18 42 18 42 25 C42 30 36 30 36 26 M60 28 C60 18 48 18 48 25 C48 30 54 30 54 26 M30 28 C30 38 42 38 42 31 M60 28 C60 38 48 38 48 31';
        parts.push(stroke(curls, GOLD_DARK, 2) + stroke(curls, GOLD, 1.1));
        parts.push(gem(pen, 45, 28, 3.4, GLASS.red));
        [[0, 0], [90, 0], [0, 56], [90, 56]].forEach(([x, y]) => parts.push(`<path d="M${x} ${y}h${x ? -9 : 9}l${x ? 9 : -9} ${y ? -9 : 9}z" fill="${GOLD}" stroke="${INK}" stroke-width="0.8"/>`));
    }
    parts.push(metal(pen, rr(38, 45, 14, 13, 2), METAL.brass, { line: 0.9 }));
    parts.push(dot(45, 50.5, 1.6, INK) + `<path d="M44.2 51 L45.8 51 L46.4 55 L43.6 55 Z" fill="${INK}"/>`);
    return parts.join('');
}

function treasureChest(pen) {
    const parts = [wood(pen, rr(0, 0, 90, 24, 4), [0, 0, 90, 24], WOOD.walnut, { dir: 'x', planks: 2 })];
    parts.push(fill(rr(5, 4, 80, 18, 2), '#2a160b', 0.55));
    [12, 71].forEach((x) => parts.push(metal(pen, rr(x, 0, 7, 24, 1), METAL.gold, { line: 0.8 })));
    const box = rr(0, 22, 90, 58, 4);
    const inner = rr(6, 28, 78, 46, 2);
    parts.push(wood(pen, box, [0, 22, 90, 58], WOOD.walnut, { dir: 'x', planks: 3 }));
    let heap = `<path d="${inner}" fill="${radial(pen, [[0, '#fff1a0'], [0.6, '#d9a73c'], [1, '#7c5414']])}"/>`;
    for (let i = 0; i < 60; ++i) heap += coin(pen, 8 + pen.random() * 74, 30 + pen.random() * 42, pen.between(2.8, 3.8), pen.random() < 0.12 ? METAL.pewter : METAL.gold);
    [[22, 44, GLASS.red], [64, 40, GLASS.blue], [44, 60, GLASS.green], [70, 62, GLASS.purple], [30, 62, GLASS.teal]].forEach(([x, y, c]) => { heap += gem(pen, x, y, 3.6, c); });
    heap += ball(pen, 50, 42, 6, METAL.gold, 0.8) + `<circle cx="50" cy="42" r="3.8" fill="#7a1420" stroke="${INK}" stroke-width="0.5"/>`;
    heap += stroke('M12 36 Q30 48 26 70', '#f8f4ec', 1.8, 0.9) + stroke('M12 36 Q30 48 26 70', '#c9c2b5', 0.6, 0.9, ' stroke-dasharray="0.4 1.6"');
    parts.push(clip(pen, inner, heap + `<path d="${inner}" transform="translate(-1.5 -1.5)" fill="none" stroke="#000" stroke-width="3" opacity="0.3"/>`));
    parts.push(outline(inner, 0.9));
    [12, 71].forEach((x) => parts.push(metal(pen, rr(x, 22, 7, 6.5, 1), METAL.gold, { line: 0.8 }), metal(pen, rr(x, 73.5, 7, 6.5, 1), METAL.gold, { line: 0.8 })));
    return { body: parts.join(''), over: glow(pen, 45, 51, 44, '#ffe27a', 0.25) };
}

function strongbox(pen) {
    const parts = [metal(pen, rr(0, 0, 50, 38, 3), METAL.iron, { line: LINE })];
    parts.push(outline(rr(4, 4, 42, 30, 2), 0.8, METAL.iron.dark));
    const rivets = [...Array.from({ length: 6 }, (_, i) => [6 + i * 7.6, 2.3]), ...Array.from({ length: 6 }, (_, i) => [6 + i * 7.6, 35.7]),
        ...Array.from({ length: 3 }, (_, i) => [2.3, 11 + i * 8]), ...Array.from({ length: 3 }, (_, i) => [47.7, 11 + i * 8])];
    parts.push(rivets.map(([x, y]) => dot(x, y, 0.9, METAL.iron.dark) + dot(x - 0.3, y - 0.3, 0.4, METAL.iron.light)).join(''));
    parts.push(metal(pen, rr(19, 26, 12, 12, 2), METAL.brass, { line: 0.8 }) + dot(25, 31, 1.4, INK) + `<path d="M24.3 31.5h1.4l0.5 3.5h-2.4z" fill="${INK}"/>`);
    return parts.join('');
}

function wardrobe(pen, tone) {
    const parts = [wood(pen, rr(0, 0, 120, 62, 3), [0, 0, 120, 62], tone, { dir: 'x', planks: 0 })];
    parts.push(wood(pen, rr(6, 6, 108, 50, 2), [6, 6, 108, 50], { ...tone, light: mix(tone.light, '#ffffff', 0.1) }, { dir: 'x', planks: 2, line: THIN }));
    parts.push(stroke('M44 3 Q60 -3 76 3', tone.grain, 1.2) + stroke('M50 3.5 Q60 0 70 3.5', tone.light, 0.8, 0.6));
    parts.push(stroke('M60 56V62', INK, 1) + dot(57, 59, 1.1, METAL.brass.mid) + dot(63, 59, 1.1, METAL.brass.mid));
    return parts.join('');
}

// Shelves: a board against the wall (top edge) with goods on it. The goods differ per trade.

function shelf(pen, w, tone, goods) {
    const parts = [wood(pen, rr(0, 3, w, 37, 2), [0, 3, w, 37], tone, { dir: 'x', planks: 0 })];
    parts.push(wood(pen, rr(0, 0, w, 6, 1.5), [0, 0, w, 6], WOOD.walnut, { dir: 'x', line: THIN, bevelSize: 0.6, knots: 0 }));
    [0, w - 6].forEach((x) => parts.push(wood(pen, rr(x, 0, 6, 40, 1.5), [x, 0, 6, 40], WOOD.walnut, { dir: 'y', line: THIN, bevelSize: 0.6, knots: 0 })));
    parts.push(goods(pen, 9, w - 13));
    return parts.join('');
}

/** Places items from x0 to x1: next(x) returns [svg, width] or null; small gaps between. */
function fillRow(pen, x0, x1, next, gap = [0.5, 3]) {
    let x = x0;
    const out = [];
    for (let guard = 0; guard < 200; ++guard) {
        const item = next(x);
        if (!item || x + item[1] > x1) break;
        out.push(item[0]);
        x += item[1] + pen.between(...gap);
    }
    return out.join('');
}

const shadowed = (pen, d, content) => castShadow(pen, d, { dx: 1, dy: 1.6, blur: 1, opacity: 0.4 }) + content;

const GOODS = {
    bottles: (pen, x0, x1) => {
        let row = 0;
        return fillRow(pen, x0, x1, (x) => {
            const r = pen.between(5, 6);
            const color = [GLASS.green, GLASS.brown, GLASS.green, GLASS.clear, GLASS.amber][Math.floor(pen.random() * 5)];
            const y = (row++ % 2 ? 28 : 16) + pen.jitter(1.5);
            return [shadowed(pen, ell(x + r, y, r), bottleTop(pen, x + r, y, r, color)), r * 1.25];
        }, [0, 1]);
    },
    potions: (pen, x0, x1) => {
        let row = 0;
        return fillRow(pen, x0, x1, (x) => {
            const r = pen.between(5, 6.5);
            const color = [GLASS.purple, GLASS.red, GLASS.blue, GLASS.green, GLASS.teal, GLASS.amber][Math.floor(pen.random() * 6)];
            const y = (row++ % 2 ? 27 : 16) + pen.jitter(1.5);
            return [shadowed(pen, ell(x + r, y, r), flask(pen, x + r, y, r, color)), r * 1.4];
        }, [0, 1.5]);
    },
    books: (pen, x0, x1) => fillRow(pen, x0, x1, (x) => {
        if (pen.random() < 0.1) return [bookFlat(pen, x + 11, 22, 20, 15, pen.jitter(6), BOOK_COLORS[Math.floor(pen.random() * BOOK_COLORS.length)]), 22];
        const w = pen.between(3.5, 6.5);
        const h = pen.between(22, 29);
        return [bookUpright(x, 36 - h, w, h, BOOK_COLORS[Math.floor(pen.random() * BOOK_COLORS.length)]), w];
    }, [0, 0.6]),
    pottery: (pen, x0, x1) => fillRow(pen, x0, x1, (x) => {
        const r = pen.between(6, 9);
        const tone = pen.random() < 0.3 ? STONE.warm : { ...CLAY, mid: mix(CLAY.mid, '#8a5a3a', pen.random() * 0.6) };
        const y = pen.between(19, 24);
        return [shadowed(pen, ell(x + r, y, r), jar(pen, x + r, y, r, tone)), r * 2];
    }),
    bread: (pen, x0, x1) => fillRow(pen, x0, x1, (x) => {
        if (pen.random() < 0.4) {
            const r = pen.between(7, 8.5);
            return [shadowed(pen, ell(x + r, 22, r), roundLoaf(pen, x + r, 22, r)), r * 2];
        }
        return [shadowed(pen, ell(x + 6, 22, 5.5, 12), loaf(pen, x + 6, 22, 12, 5.5, 90 + pen.jitter(8))), 12];
    }),
    cloth: (pen, x0, x1) => fillRow(pen, x0, x1, (x) => {
        const w = pen.between(9, 12);
        const tone = [CLOTH.red, CLOTH.blue, CLOTH.green, CLOTH.ochre, CLOTH.purple, CLOTH.cream, CLOTH.teal][Math.floor(pen.random() * 7)];
        return [shadowed(pen, rr(x, 8, w, 28, 2), cloth(pen, rr(x, 8, w, 28, 2), [x, 8, w, 28], tone, { folds: 1, sheen: 0.1 })
            + `<ellipse cx="${f(x + w / 2)}" cy="34" rx="${f(w / 2 - 0.4)}" ry="2" fill="${tone.light}" stroke="${INK}" stroke-width="0.5"/>`
            + `<ellipse cx="${f(x + w / 2)}" cy="34" rx="${f(w / 4)}" ry="1" fill="none" stroke="${tone.dark}" stroke-width="0.5"/>`), w];
    }, [0.3, 1]),
    herbs: (pen, x0, x1) => fillRow(pen, x0, x1, (x) => {
        if (pen.random() < 0.45) {
            const r = pen.between(4.5, 6);
            return [shadowed(pen, ell(x + r, 26, r), jar(pen, x + r, 26, r, { light: '#e8e2cf', mid: '#c4bba2', dark: '#8a826c' })), r * 2];
        }
        const leaves = Array.from({ length: 7 }, (_, i) => `<ellipse cx="${f(x + 6 + pen.jitter(4))}" cy="${f(12 + i * 3 + pen.jitter(1))}" rx="3.4" ry="1.6" fill="${i % 2 ? '#6f9a4a' : '#557d38'}" stroke="#1f3317" stroke-width="0.4" transform="rotate(${f(pen.jitter(50))} ${f(x + 6)} ${f(12 + i * 3)})"/>`).join('');
        return [leaves + stroke(`M${f(x + 3)} 33H${f(x + 9)}`, '#8a5a2a', 1.4), 12];
    }),
    scrolls: (pen, x0, x1) => fillRow(pen, x0, x1, (x) => {
        const items = Array.from({ length: 3 }, (_, i) => scrollRoll(pen, x + 6, 12 + i * 8, 26, 3.4, 90 + pen.jitter(8))).join('');
        return [items, 10];
    }),
    perfume: (pen, x0, x1) => fillRow(pen, x0, x1, (x) => {
        const r = pen.between(3.4, 4.6);
        const color = [GLASS.pink, GLASS.teal, GLASS.purple, GLASS.amber, GLASS.clear][Math.floor(pen.random() * 5)];
        const y = pen.between(14, 30);
        const body = poly(ring(x + r, y, 6, r, r, pen.random()));
        return [shadowed(pen, body, `<path d="${body}" fill="${linear(pen, [[0, mix(color, '#ffffff', 0.6)], [0.5, color], [1, mix(color, '#000000', 0.35)]])}" stroke="${INK}" stroke-width="0.6"/>`
            + ball(pen, x + r, y, r * 0.42, METAL.gold, 0.4)), r * 2 + 1];
    }),
    shoes: (pen, x0, x1) => fillRow(pen, x0, x1, (x) => {
        const tone = [CLOTH.leather, WOOD.walnut, { light: '#6b5a4a', mid: '#4a3a2c', dark: '#2a2018' }][Math.floor(pen.random() * 3)];
        return [shoe(pen, x + 4, 22, 9, tone, -4) + shoe(pen, x + 13, 22, 9, tone, 4), 18];
    }, [1.5, 3]),
};
const BOOK_COLORS = ['#7a2a24', '#2e4a6b', '#3f5a2e', '#6b4a2a', '#5a2e5a', '#8a6a2a', '#2a2a2a', '#7a4a2e', '#2e5a5a'];

/** Shoe seen from above: toe at the front (bottom). */
function shoe(pen, cx, cy, w, tone, angle = 0) {
    const d = `M${f(cx)} ${f(cy - 13)}C${f(cx + w * 0.55)} ${f(cy - 13)} ${f(cx + w * 0.5)} ${f(cy - 3)} ${f(cx + w * 0.55)} ${f(cy + 4)}C${f(cx + w * 0.6)} ${f(cy + 13)} ${f(cx - w * 0.6)} ${f(cy + 13)} ${f(cx - w * 0.55)} ${f(cy + 4)}C${f(cx - w * 0.5)} ${f(cy - 3)} ${f(cx - w * 0.55)} ${f(cy - 13)} ${f(cx)} ${f(cy - 13)}Z`;
    const opening = ell(cx, cy - 6, w * 0.3, 5);
    return group(shadowed(pen, d, `<path d="${d}" fill="${radial(pen, [[0, tone.light], [0.6, tone.mid], [1, tone.dark]], { cx: 0.4, cy: 0.6 })}" stroke="${INK}" stroke-width="0.7"/>`
        + `<path d="${opening}" fill="#24160d"/>` + stroke(`M${f(cx - 2)} ${f(cy + 1)}h4M${f(cx - 2)} ${f(cy + 3.5)}h4`, tone.light, 0.6, 0.8)), `rotate(${angle} ${f(cx)} ${f(cy)})`);
}

/** Rolled scroll along the angle (degrees): paper cylinder, wooden knobs, a red ribbon. */
function scrollRoll(pen, cx, cy, length, r, angle = 0) {
    const x = cx - length / 2;
    return group(shadowed(pen, rr(x, cy - r, length, 2 * r, r), `<path d="${rr(x, cy - r, length, 2 * r, r * 0.6)}" fill="${linear(pen, [[0, PAPER.mid], [0.35, PAPER.light], [1, PAPER.dark]], [0, 0, 0, 1])}" stroke="${INK}" stroke-width="0.6"/>`
        + ball(pen, x - 0.6, cy, r * 0.7, WOOD.walnut, 0.5) + ball(pen, x + length + 0.6, cy, r * 0.7, WOOD.walnut, 0.5)
        + `<rect x="${f(cx - 1)}" y="${f(cy - r)}" width="2" height="${f(2 * r)}" fill="#a3242a"/>`), `rotate(${f(angle)} ${f(cx)} ${f(cy)})`);
}

function mugRow(pen, count) {
    const w = 18 + (count - 1) * 19 + 2;
    const parts = [wood(pen, rr(0, 0, w, 8, 2), [0, 0, w, 8], WOOD.walnut, { dir: 'x', line: THIN })];
    for (let i = 0; i < count; ++i) {
        const cx = 10 + i * 19;
        parts.push(dot(cx, 4, 1.2, METAL.iron.dark));
        parts.push(shadowed(pen, ell(cx, 18, 8), group(mugTop(pen, 0, 0, 8, { kind: i % 3 === 2 ? 'pewter' : 'wood', full: false }), `translate(${cx} 18) rotate(-90)`)));
    }
    return parts.join('');
}

function weaponRack(pen, kind) {
    const parts = [];
    [0, 134].forEach((x) => parts.push(wood(pen, rr(x, 0, 8, 60, 2), [x, 0, 8, 60], WOOD.walnut, { dir: 'y', line: THIN })));
    parts.push(wood(pen, rr(0, 8, 142, 8, 2), [0, 8, 142, 8], WOOD.walnut, { dir: 'x', line: THIN }));
    parts.push(wood(pen, rr(0, 46, 142, 8, 2), [0, 46, 142, 8], WOOD.walnut, { dir: 'x', line: THIN }));
    const sword = (x) => metal(pen, `M${x - 2} 16 L${x + 2} 16 L${x + 2} 50 L${x} 56 L${x - 2} 50 Z`, METAL.steel, { line: 0.7, vector: [0, 0, 1, 0] })
        + stroke(`M${x} 18V50`, METAL.steel.dark, 0.5, 0.7)
        + metal(pen, rr(x - 7, 13, 14, 3.4, 1.5), METAL.brass, { line: 0.7 })
        + shape(rr(x - 1.6, 3, 3.2, 10, 1), WOOD.ebony.mid, 0.7) + ball(pen, x, 3, 2.6, METAL.brass, 0.6);
    const spear = (x) => shape(rr(x - 1.3, 2, 2.6, 52, 1.3), WOOD.oak.mid, 0.7)
        + metal(pen, `M${x} 52 L${x + 3.4} 58 L${x} 66 L${x - 3.4} 58 Z`, METAL.steel, { line: 0.7 });
    const axe = (x) => shape(rr(x - 1.5, 4, 3, 52, 1.5), WOOD.oak.mid, 0.7)
        + metal(pen, `M${x + 1} 42 Q${x + 12} 40 ${x + 13} 50 Q${x + 12} 58 ${x + 1} 54 Z`, METAL.steel, { line: 0.8 });
    const mace = (x) => shape(rr(x - 1.5, 4, 3, 46, 1.5), WOOD.walnut.mid, 0.7) + ball(pen, x, 52, 6, METAL.iron)
        + ring(x, 52, 8, 6.5).map(([px, py]) => dot(px, py, 1.2, METAL.iron.dark)).join('');
    if (kind === 'blades') {
        [18, 34, 50, 66].forEach((x) => parts.push(sword(x)));
        [86, 100, 114, 126].forEach((x) => parts.push(spear(x)));
    } else {
        [18, 40].forEach((x) => parts.push(axe(x)));
        [64, 80].forEach((x) => parts.push(mace(x)));
        parts.push(shield(pen, 112, 38, 17, CLOTH.red));
    }
    return parts.join('');
}

function shield(pen, cx, cy, r, tone) {
    return ball(pen, cx, cy, r, WOOD.oak, LINE)
        + `<path d="${ell(cx, cy, r - 2.5)}" fill="${tone.mid}" opacity="0.85"/>`
        + stroke(`M${cx} ${cy - r + 2.5}V${cy + r - 2.5}M${cx - r + 2.5} ${cy}H${cx + r - 2.5}`, tone.light, 2.4, 0.8)
        + `<circle cx="${cx}" cy="${cy}" r="${r - 1.2}" fill="none" stroke="${METAL.iron.mid}" stroke-width="2.2"/>`
        + ball(pen, cx, cy, r * 0.3, METAL.steel);
}

function armourStand(pen, kind) {
    const parts = [post(pen, 30, 26, 16, WOOD.walnut)];
    if (kind === 'plate') {
        [[11, 26], [49, 26]].forEach(([x, y]) => {
            parts.push(metal(pen, ell(x, y, 11, 13), METAL.steel, { line: THIN }));
            parts.push(stroke(`M${x - 8} ${y - 3}Q${x} ${y - 9} ${x + 8} ${y - 3}M${x - 8} ${y + 3}Q${x} ${y - 3} ${x + 8} ${y + 3}`, METAL.steel.dark, 0.8, 0.8));
        });
        parts.push(metal(pen, rr(16, 12, 28, 32, 11), METAL.steel, { line: THIN }));
        parts.push(ball(pen, 30, 26, 11, METAL.steel));
        parts.push(stroke('M30 15V37', METAL.steel.dark, 1.2) + stroke('M23 24h4M33 24h4', INK, 1.2));
        parts.push(stroke('M30 14 Q34 6 30 0', CLOTH.red.mid, 3.4) + stroke('M30 14 Q34 6 30 0', CLOTH.red.light, 1.2, 0.8));
    } else {
        const mail = (d, box) => {
            const id = pen.id('p');
            pen.defs.push(`<pattern id="${id}" patternUnits="userSpaceOnUse" width="2.4" height="2.4"><circle cx="1.2" cy="1.2" r="0.85" fill="none" stroke="${METAL.iron.dark}" stroke-width="0.45"/></pattern>`);
            return metal(pen, d, METAL.pewter, { line: THIN }) + fill(d, `url(#${id})`, 0.8) + dabs(pen, box, '#fff', 4, { opacity: 0.2 });
        };
        parts.push(mail(rr(2, 12, 56, 30, 14), [2, 12, 56, 30]));
        parts.push(mail(ell(30, 24, 12, 12), [18, 12, 24, 24]));
        parts.push(stroke('M18 24 Q30 30 42 24', CLOTH.leather.dark, 2.4) + ball(pen, 30, 22, 4, METAL.steel, 0.6));
        parts.push(cloth(pen, rr(10, 36, 40, 10, 3), [10, 36, 40, 10], CLOTH.leather, { dir: 'x', folds: 0 }));
    }
    return parts.join('');
}

// Kitchen and fire

/** Ring of rounded stones around a centre. */
function stoneRing(pen, cx, cy, radius, count, size, tone = STONE.grey) {
    return Array.from({ length: count }, (_, i) => {
        const a = (i / count) * TAU + pen.jitter(0.05);
        const [x, y] = polar(cx, cy, radius + pen.jitter(1.5), a);
        const s = size * pen.between(0.85, 1.1);
        const d = blob(pen, x, y, s, s * 0.78, 8, 0.12, a + Math.PI / 2);
        const variant = { ...tone, light: mix(tone.light, '#e8dcc4', pen.random() * 0.4) };
        return stoneBlock(pen, d, [x - s, y - s, 2 * s, 2 * s], variant);
    }).join('');
}

function cauldronTop(pen, cx, cy, r, liquid, { ladle = true } = {}) {
    const parts = [];
    [-1, 1].forEach((side) => parts.push(stroke(`M${f(cx + side * r * 0.95)} ${f(cy - r * 0.3)}Q${f(cx + side * r * 1.25)} ${f(cy)} ${f(cx + side * r * 0.95)} ${f(cy + r * 0.3)}`, METAL.iron.dark, 2.2)));
    parts.push(metal(pen, ell(cx, cy, r), METAL.iron, { line: LINE }));
    const surface = ell(cx, cy, r * 0.8);
    let inside = `<path d="${surface}" fill="${radial(pen, [[0, liquid.light], [0.65, liquid.mid], [1, liquid.dark]], { cx: 0.45, cy: 0.45 })}"/>`;
    if (liquid.chunks) {
        for (let i = 0; i < 12; ++i) {
            const [x, y] = polar(cx, cy, r * 0.6 * Math.sqrt(pen.random()), pen.random() * TAU);
            inside += `<path d="${blob(pen, x, y, r * 0.09, r * 0.07, 6, 0.2)}" fill="${['#e07a2a', '#5f8a3a', '#8a4a2a', '#e8d6a0'][i % 4]}" stroke="${INK}" stroke-width="0.4"/>`;
        }
    }
    for (let i = 0; i < 7; ++i) {
        const [x, y] = polar(cx, cy, r * 0.55 * Math.sqrt(pen.random()), pen.random() * TAU);
        inside += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * pen.between(0.04, 0.09))}" fill="none" stroke="${liquid.light}" stroke-width="0.6" opacity="0.8"/>`;
    }
    parts.push(clip(pen, surface, inside + `<path d="${surface}" transform="translate(1.5 1.5)" fill="none" stroke="#000" stroke-width="3" opacity="0.35"/>`));
    parts.push(outline(surface, 0.9));
    if (ladle) {
        parts.push(stroke(`M${f(cx + r * 0.2)} ${f(cy + r * 0.1)}L${f(cx + r * 1.3)} ${f(cy - r * 0.75)}`, INK, 3.6) + stroke(`M${f(cx + r * 0.2)} ${f(cy + r * 0.1)}L${f(cx + r * 1.3)} ${f(cy - r * 0.75)}`, WOOD.oak.mid, 2.2));
    }
    return parts.join('');
}

const STEW = { light: '#d9904a', mid: '#a95a2a', dark: '#5e2f14', chunks: true };
const BREW = { light: '#c9ff8a', mid: '#5fc24a', dark: '#1f5a28' };

function flames(pen, cx, cy, spread, count, size) {
    return Array.from({ length: count }, () => {
        const [x, y] = polar(cx, cy, spread * Math.sqrt(pen.random()), pen.random() * TAU);
        return flame(x, y, size * pen.between(0.7, 1.2), -90 + pen.jitter(25));
    }).join('');
}

function roundHearth(pen) {
    const c = 85;
    const parts = [`<path d="${ell(c, c, 81)}" fill="#5a534a" stroke="${INK}" stroke-width="${LINE}"/>`];
    parts.push(`<path d="${ell(c, c, 56)}" fill="${radial(pen, [[0, '#9a9188'], [1, '#4a4440']])}"/>`);
    parts.push(embers(pen, c, c, 40, 40, 22));
    [[0.35, 44], [1.95, 46], [3.4, 44], [4.9, 46]].forEach(([a, l]) => {
        const [x1, y1] = polar(c, c, l, a);
        const [x2, y2] = polar(c, c, 9, a + 0.25);
        parts.push(log(pen, x1, y1, x2, y2, 6, { charred: true }));
    });
    parts.push(stoneRing(pen, c, c, 67, 15, 14));
    const [px, py] = polar(c, c, 64, Math.PI * 0.78);
    parts.push(castShadow(pen, ell(px, py, 20), { dx: 2, dy: 3, blur: 2.5, opacity: 0.5 }) + cauldronTop(pen, px, py, 20, STEW, { ladle: false }));
    const [qx, qy] = polar(c, c, 66, Math.PI * 1.85);
    parts.push(stroke(`M${f(qx)} ${f(qy)}L${f(qx + 18)} ${f(qy - 12)}`, INK, 4.4) + stroke(`M${f(qx)} ${f(qy)}L${f(qx + 18)} ${f(qy - 12)}`, METAL.iron.mid, 2.8));
    parts.push(metal(pen, ell(qx, qy, 12), METAL.iron, { line: THIN }) + `<path d="${ell(qx, qy, 9.5)}" fill="#3a2a20"/>`
        + [[-3, -2], [2, 1], [-1, 3]].map(([dx, dy]) => `<ellipse cx="${f(qx + dx * 1.4)}" cy="${f(qy + dy * 1.4)}" rx="3.4" ry="2.3" fill="#f3e2b0" stroke="#d99a3a" stroke-width="0.8"/>`).join(''));
    return { body: parts.join(''), over: flames(pen, c, c, 18, 9, 8) + glow(pen, c, c, 85, FIRE.orange, 0.38) + glow(pen, c, c, 38, FIRE.yellow, 0.4) };
}

function spitHearth(pen) {
    const parts = [];
    const blocks = [];
    for (let x = 0; x < 160; x += 20) blocks.push([x, 0, 20, 16], [x, 94, 20, 16]);
    for (let y = 16; y < 94; y += 26) blocks.push([0, y, 18, 26], [142, y, 18, 26]);
    parts.push(`<path d="${rr(0, 0, 160, 110, 4)}" fill="#4f4842"/>`);
    parts.push(`<path d="${rr(18, 16, 124, 78)}" fill="${radial(pen, [[0, '#8f867c'], [1, '#3a3430']])}"/>`);
    parts.push(embers(pen, 80, 55, 46, 26, 20));
    parts.push(log(pen, 40, 66, 110, 46, 6, { charred: true }) + log(pen, 118, 68, 52, 44, 5.5, { charred: true }));
    parts.push(blocks.map(([x, y, w, h]) => stoneBlock(pen, rr(x + 0.8, y + 0.8, w - 1.6, h - 1.6, 2.5), [x, y, w, h], STONE.warm)).join(''));
    parts.push(outline(rr(0, 0, 160, 110, 4), LINE));
    const rod = 'M6 55H158';
    parts.push(stroke(rod, INK, 3.6) + stroke(rod, METAL.iron.light, 1.8));
    [[10, 55], [150, 55]].forEach(([x, y]) => parts.push(metal(pen, `M${x - 5} ${y - 6}L${x + 5} ${y - 6}L${x + 5} ${y + 6}L${x - 5} ${y + 6}Z`, METAL.iron, { line: THIN })));
    parts.push(stroke('M158 55V70H164', INK, 3.4) + stroke('M158 55V70H164', METAL.iron.light, 1.6));
    const roast = blob(pen, 80, 55, 24, 13, 12, 0.08);
    parts.push(castShadow(pen, roast, { dx: 2, dy: 3, blur: 2.5, opacity: 0.5 }) + `<path d="${roast}" fill="${radial(pen, [[0, '#e9a55a'], [0.6, '#b0582a'], [1, '#6a2a12']], { cx: 0.4, cy: 0.35 })}" stroke="${INK}" stroke-width="${THIN}"/>`
        + stroke('M64 50 Q80 44 96 50', '#ffd59a', 1.2, 0.7) + stroke('M60 58 Q80 64 100 58', '#5a2410', 1, 0.5));
    return { body: parts.join(''), over: flames(pen, 80, 70, 14, 6, 6) + glow(pen, 80, 55, 80, FIRE.orange, 0.35) };
}

function fireplace(pen, brick = false) {
    const tone = brick ? STONE.brick : STONE.grey;
    const parts = [];
    const blocks = [];
    for (let x = 0; x < 180; x += 30) blocks.push([x, 0, 30, 20]);
    [20, 50].forEach((y) => blocks.push([0, y, 30, 30], [150, y, 30, 30]));
    parts.push(`<path d="${rr(30, 18, 120, 60)}" fill="${radial(pen, [[0, '#5a3a26'], [0.6, '#2a1d16'], [1, '#120c09']], { cx: 0.5, cy: 0.65 })}"/>`);
    parts.push(embers(pen, 90, 54, 40, 17, 20));
    parts.push(metal(pen, rr(48, 36, 5, 34, 2), METAL.iron, { line: 0.8 }) + metal(pen, rr(127, 36, 5, 34, 2), METAL.iron, { line: 0.8 }));
    parts.push(log(pen, 56, 58, 124, 50, 6.5) + log(pen, 120, 60, 60, 46, 6, { charred: true }));
    if (brick) parts.push(castShadow(pen, ell(90, 46, 17), { blur: 2, opacity: 0.5 }) + cauldronTop(pen, 90, 46, 17, STEW, { ladle: false }) + stroke('M90 18V29', METAL.iron.dark, 1.6, 1, ' stroke-dasharray="2 1"'));
    parts.push(blocks.map(([x, y, w, h]) => stoneBlock(pen, rr(x + 0.8, y + 0.8, w - 1.6, h - 1.6, 3), [x, y, w, h], tone)).join(''));
    parts.push(stoneBlock(pen, rr(4, 78, 172, 18, 3), [4, 78, 172, 18], STONE.warm, { line: LINE }));
    parts.push(stroke('M48 78V96M90 78V96M132 78V96', STONE.warm.grain, 0.8, 0.7));
    return { body: parts.join(''), over: flames(pen, 90, 56, 22, 8, 7) + glow(pen, 90, 60, 90, FIRE.orange, 0.42) };
}

function breadOven(pen) {
    const c = 75;
    const dome = ell(c, 70, 66, 64);
    const parts = [stoneBlock(pen, rr(42, 116, 66, 30, 4), [42, 116, 66, 30], STONE.warm, { line: LINE })];
    parts.push(`<path d="${dome}" fill="${radial(pen, [[0, '#d98a62'], [0.6, STONE.brick.mid], [1, STONE.brick.dark]], { cx: 0.42, cy: 0.38 })}"/>`);
    const courses = [14, 26, 38, 50, 61].map((r) => `<ellipse cx="${c}" cy="70" rx="${r}" ry="${f(r * 0.97)}" fill="none" stroke="#e3c7a2" stroke-width="1.3" opacity="0.8"/>`).join('');
    const joints = [];
    [[14, 26, 6], [26, 38, 11], [38, 50, 15], [50, 61, 19]].forEach(([a, b, n], k) => {
        for (let i = 0; i < n; ++i) {
            const angle = (i + (k % 2) * 0.5) / n * TAU;
            const [x1, y1] = polar(c, 70, a, angle);
            const [x2, y2] = polar(c, 70, b, angle);
            joints.push(`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`);
        }
    });
    parts.push(clip(pen, dome, courses + stroke(joints.join(''), '#e3c7a2', 1.1, 0.8) + dabs(pen, [9, 6, 132, 128], '#000', 40, { opacity: 0.08 })));
    parts.push(outline(dome, LINE));
    parts.push(`<path d="${ell(c, 70, 8)}" fill="#1a110c" stroke="${INK}" stroke-width="${THIN}"/>`);
    const mouth = 'M55 134 L55 118 Q75 100 95 118 L95 134 Z';
    parts.push(`<path d="${mouth}" fill="${radial(pen, [[0, '#ffd36b'], [0.45, '#e2601e'], [1, '#2a120a']], { cx: 0.5, cy: 0.3 })}" stroke="${INK}" stroke-width="${LINE}"/>`);
    parts.push(metal(pen, rr(100, 120, 24, 22, 3), METAL.iron, { line: THIN }) + dot(112, 131, 2, METAL.iron.dark));
    return { body: parts.join(''), over: glow(pen, 75, 128, 40, FIRE.orange, 0.45) };
}

function stove(pen) {
    const parts = [metal(pen, rr(0, 0, 100, 72, 6), METAL.iron, { line: LINE })];
    [[30, 30, 17], [72, 30, 14]].forEach(([x, y, r]) => parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${METAL.iron.dark}" stroke="${INK}" stroke-width="0.9"/>`
        + `<circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="none" stroke="${METAL.iron.light}" stroke-width="0.8" opacity="0.6"/>`
        + `<circle cx="${x}" cy="${y}" r="${r * 0.33}" fill="none" stroke="${METAL.iron.light}" stroke-width="0.8" opacity="0.6"/>`));
    parts.push(castShadow(pen, ell(72, 30, 12.5), { blur: 1.5 }) + metal(pen, ell(72, 30, 12.5), METAL.copper, { line: THIN }) + ball(pen, 72, 30, 3, WOOD.ebony, 0.7)
        + stroke('M84 30H96', INK, 3.4) + stroke('M84 30H96', WOOD.walnut.mid, 2));
    parts.push(ball(pen, 88, 10, 7.5, METAL.iron) + `<circle cx="88" cy="10" r="4.5" fill="#1a1512"/>`);
    parts.push(metal(pen, rr(30, 56, 40, 14, 2), METAL.iron, { line: THIN }));
    parts.push(stroke('M36 61H64M36 64.5H64', '#ff8a2a', 1.4));
    parts.push([[4, 4], [96, 4], [4, 68], [96, 68]].map(([x, y]) => dot(x, y, 1.2, METAL.iron.light)).join(''));
    return { body: parts.join(''), over: glow(pen, 50, 66, 28, FIRE.orange, 0.4) };
}

function cauldronOnFire(pen, liquid, magic = false) {
    const c = 45;
    const parts = [`<path d="${ell(c, c, 40)}" fill="#4a4440" opacity="0.9"/>`, embers(pen, c, c, 38, 38, 16)];
    parts.push(stoneRing(pen, c, c, 40, 9, 7.5, STONE.dark));
    parts.push(castShadow(pen, ell(c, c, 29), { blur: 2.5, opacity: 0.55 }) + cauldronTop(pen, c, c, 29, liquid, { ladle: !magic }));
    const steam = blurred(pen, [[-8, -6, 9], [6, -10, 7], [2, 4, 8]].map(([dx, dy, r]) => dot(c + dx, c + dy, r, '#ffffff', 0.28)).join(''), 3);
    return { body: parts.join(''), over: steam + (magic ? glow(pen, c, c, 45, '#8dff7a', 0.45) : glow(pen, c, c, 45, FIRE.orange, 0.3)) };
}

function washTub(pen) {
    const outer = ell(45, 35, 45, 35);
    const inner = ell(45, 35, 38.5, 28.5);
    const staves = ring(45, 35, 26, 1, 1).map(([ux, uy]) => `M${f(45 + (ux - 45) * 38.5)} ${f(35 + (uy - 35) * 28.5)}L${f(45 + (ux - 45) * 45)} ${f(35 + (uy - 35) * 35)}`).join('');
    return `<path d="${outer}" fill="${radial(pen, [[0, WOOD.oak.light], [0.8, WOOD.oak.mid], [1, WOOD.oak.dark]])}"/>`
        + stroke(staves, WOOD.oak.grain, 0.8, 0.6)
        + `<ellipse cx="45" cy="35" rx="43" ry="33" fill="none" stroke="${METAL.iron.dark}" stroke-width="2.4"/>`
        + `<path d="${inner}" fill="${radial(pen, [[0, WATER.light], [0.65, WATER.mid], [1, WATER.dark]], { cx: 0.45, cy: 0.42 })}" stroke="${INK}" stroke-width="0.9"/>`
        + clip(pen, inner, Array.from({ length: 9 }, () => `<circle cx="${f(pen.between(14, 30))}" cy="${f(pen.between(16, 40))}" r="${f(pen.between(1.2, 2.6))}" fill="none" stroke="#ffffff" stroke-width="0.7" opacity="0.8"/>`).join('')
            + `<ellipse cx="50" cy="30" rx="10" ry="6" fill="none" stroke="#ffffff" stroke-width="0.6" opacity="0.5"/>`)
        + outline(outer, LINE);
}

function sink(pen) {
    const parts = [stoneBlock(pen, rr(0, 0, 110, 60, 4), [0, 0, 110, 60], STONE.grey, { line: LINE })];
    const basin = rr(10, 10, 58, 40, 9);
    parts.push(`<path d="${basin}" fill="${radial(pen, [[0, WATER.light], [0.7, WATER.mid], [1, WATER.dark]])}" stroke="${INK}" stroke-width="${THIN}"/>`);
    parts.push(clip(pen, basin, `<path d="${basin}" transform="translate(2 2)" fill="none" stroke="#000" stroke-width="4" opacity="0.3"/>` + `<ellipse cx="32" cy="24" rx="12" ry="5" fill="#ffffff" opacity="0.3"/>`));
    parts.push(wood(pen, rr(74, 6, 32, 48, 2), [74, 6, 32, 48], WOOD.grey, { dir: 'y', planks: 4, line: THIN }));
    parts.push(plateTop(pen, 88, 22, 9) + plateTop(pen, 92, 40, 8));
    return parts.join('');
}

function woodpile(pen) {
    const parts = [];
    [12, 26, 40].forEach((y) => parts.push(log(pen, 120 + pen.jitter(3), y, 10 + pen.jitter(3), y, 7)));
    [19, 33].forEach((y) => parts.push(log(pen, 112 + pen.jitter(3), y, 16 + pen.jitter(3), y, 6.5)));
    parts.push(stroke('M4 50 L22 46 M100 52 L118 50', WOOD.pine.mid, 2) + stroke('M110 6 L126 10', WOOD.pine.mid, 2));
    return parts.join('');
}

// Lighting (the glow lies above the shadow layer)

function candle(pen, kind) {
    if (kind === 'single') {
        const c = 24;
        return {
            body: metal(pen, ell(c, c, 7.5), METAL.brass, { line: 0.8 }) + stroke(`M${c + 7} ${c}h5`, METAL.brass.dark, 2) + candleTop(pen, c, c, 4),
            over: glow(pen, c, c, 24, '#ffcf6b', 0.55) + flame(c, c - 1, 2.2),
        };
    }
    if (kind === 'group') {
        const c = 30;
        const spots = [[c - 5, c - 3, 3.6], [c + 5, c - 2, 3.2], [c, c + 5, 4]];
        return {
            body: metal(pen, ell(c, c, 13), METAL.pewter, { line: 0.8 }) + spots.map(([x, y, r]) => candleTop(pen, x, y, r)).join(''),
            over: glow(pen, c, c, 30, '#ffcf6b', 0.55) + spots.map(([x, y]) => flame(x, y - 1, 1.9)).join(''),
        };
    }
    const c = 30;
    const feet = ring(c, c, 3, 14, 14, -Math.PI / 2).map(([x, y]) => stroke(`M${c} ${c}Q${f((x + c) / 2 + 3)} ${f((y + c) / 2)} ${f(x)} ${f(y)}`, INK, 3.2) + stroke(`M${c} ${c}Q${f((x + c) / 2 + 3)} ${f((y + c) / 2)} ${f(x)} ${f(y)}`, METAL.iron.mid, 1.6)).join('');
    return {
        body: feet + metal(pen, ell(c, c, 6.5), METAL.iron, { line: 0.8 }) + candleTop(pen, c, c, 4.4),
        over: glow(pen, c, c, 30, '#ffcf6b', 0.55) + flame(c, c - 1, 2.4),
    };
}

function candelabra(pen) {
    const cups = [[12, 30], [35, 20], [58, 30]];
    const arms = 'M35 34 Q22 40 12 30 M35 34 Q48 40 58 30 M35 34 V20';
    return {
        body: stroke(arms, INK, 4) + stroke(arms, METAL.brass.mid, 2.4) + ball(pen, 35, 34, 5.5, METAL.brass)
            + cups.map(([x, y]) => metal(pen, ell(x, y, 5.5), METAL.brass, { line: 0.8 }) + candleTop(pen, x, y, 3.2)).join(''),
        over: glow(pen, 35, 28, 34, '#ffcf6b', 0.5) + cups.map(([x, y]) => glow(pen, x, y, 12, '#fff0b0', 0.5) + flame(x, y - 1, 1.8)).join(''),
    };
}

function chandelier(pen, iron = false) {
    const r = iron ? 46 : 60;
    const c = r + 10;
    const count = iron ? 6 : 8;
    const parts = [];
    if (iron) {
        parts.push(`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${INK}" stroke-width="6"/>` + `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${METAL.iron.mid}" stroke-width="3.8"/>`
            + `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${METAL.iron.light}" stroke-width="1" opacity="0.6" transform="translate(-0.8 -0.8)"/>`);
        parts.push(`<circle cx="${c}" cy="${c}" r="${f(r * 0.4)}" fill="none" stroke="${INK}" stroke-width="3.6"/><circle cx="${c}" cy="${c}" r="${f(r * 0.4)}" fill="none" stroke="${METAL.iron.mid}" stroke-width="2"/>`);
    } else {
        const band = `${ell(c, c, r + 5)} ${ell(c, c, r - 5)}`;
        parts.push(`<path d="${band}" fill="${radial(pen, [[0.8, WOOD.oak.light], [0.9, WOOD.oak.mid], [1, WOOD.oak.dark]])}" fill-rule="evenodd" stroke="${INK}" stroke-width="${THIN}"/>`);
        parts.push(`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${WOOD.oak.grain}" stroke-width="0.6" opacity="0.6" stroke-dasharray="14 4"/>`);
        parts.push(ring(c, c, 4, r - 4, r - 4, Math.PI / 4).map(([x, y]) => stroke(`M${c} ${c}L${f(x)} ${f(y)}`, INK, 6) + stroke(`M${c} ${c}L${f(x)} ${f(y)}`, WOOD.oak.mid, 4.4)).join(''));
    }
    const chains = ring(c, c, 4, r, r, 0).map(([x, y]) => `M${c} ${c}L${f(x)} ${f(y)}`).join('');
    parts.push(stroke(chains, METAL.iron.dark, 1.4, 0.9, ' stroke-dasharray="1.6 1.2"'));
    parts.push(ball(pen, c, c, iron ? 7 : 9, METAL.iron));
    const spots = ring(c, c, count, r, r, Math.PI / count);
    parts.push(spots.map(([x, y]) => metal(pen, ell(x, y, 4.8), METAL.brass, { line: 0.7 }) + candleTop(pen, x, y, 2.9)).join(''));
    return { body: parts.join(''), over: glow(pen, c, c, c, '#ffcf6b', 0.32) + spots.map(([x, y]) => glow(pen, x, y, 11, '#fff0b0', 0.5) + flame(x, y - 1, 1.7)).join('') };
}

function brazier(pen) {
    const c = 37;
    const feet = ring(c, c, 3, 34, 34, -Math.PI / 2).map(([x, y]) => stroke(`M${f(c + (x - c) * 0.7)} ${f(c + (y - c) * 0.7)}L${f(x)} ${f(y)}`, INK, 5) + stroke(`M${f(c + (x - c) * 0.7)} ${f(c + (y - c) * 0.7)}L${f(x)} ${f(y)}`, METAL.iron.mid, 3) + dot(x, y, 2.6, METAL.iron.dark)).join('');
    return {
        body: feet + metal(pen, ell(c, c, 28), METAL.iron, { line: LINE }) + `<circle cx="${c}" cy="${c}" r="24" fill="none" stroke="${METAL.iron.light}" stroke-width="1" opacity="0.5"/>` + embers(pen, c, c, 22, 22, 14),
        over: flames(pen, c, c, 10, 7, 6) + glow(pen, c, c, 37, FIRE.orange, 0.5),
    };
}

function lantern(pen) {
    const c = 30;
    return {
        body: `<rect x="${c - 13}" y="${c - 13}" width="26" height="26" rx="3" fill="#ffd77a" opacity="0.85" stroke="${INK}" stroke-width="0.8"/>`
            + metal(pen, rr(c - 10, c - 10, 20, 20, 2), METAL.iron, { line: THIN })
            + stroke(`M${c - 10} ${c - 10}L${c + 10} ${c + 10}M${c + 10} ${c - 10}L${c - 10} ${c + 10}`, METAL.iron.dark, 0.8)
            + `<circle cx="${c}" cy="${c}" r="4.6" fill="none" stroke="${INK}" stroke-width="2.6"/>` + `<circle cx="${c}" cy="${c}" r="4.6" fill="none" stroke="${METAL.iron.light}" stroke-width="1.2"/>`,
        over: glow(pen, c, c, 30, '#ffcf6b', 0.55),
    };
}

function wallTorch(pen) {
    const parts = [metal(pen, rr(22, 0, 16, 8, 2), METAL.iron, { line: THIN })];
    parts.push(stroke('M30 6V20', INK, 3.4) + stroke('M30 6V20', METAL.iron.mid, 1.8));
    parts.push(`<circle cx="30" cy="22" r="4.5" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="22" r="4.5" fill="none" stroke="${METAL.iron.mid}" stroke-width="1.6"/>`);
    parts.push(stroke('M30 12L31 40', INK, 6) + stroke('M30 12L31 40', WOOD.walnut.mid, 4.4));
    parts.push(`<path d="${blob(pen, 31, 42, 4.6, 4, 7, 0.1)}" fill="#3a2a1e" stroke="${INK}" stroke-width="0.8"/>`);
    return { body: parts.join(''), over: glow(pen, 31, 48, 31, FIRE.orange, 0.6) + flame(31, 47, 6.5, 90) + flame(29, 46, 4, 110) + flame(33, 46, 4, 70) };
}

// Textiles (rugs lie flat: almost no shadow)

/** Ornamental rug: border band with motifs, field with a fine pattern, a medallion with a rosette, scrolls, fringe. */
function ornamentRug(pen, w, h, palette, { oval = false, medallions = 1 } = {}) {
    const fringeSize = 6;
    const x0 = oval ? fringeSize : fringeSize;
    const [cx, cy] = [x0 + w / 2, h / 2];
    const inset = (k) => (oval ? ell(cx, cy, w / 2 - k, h / 2 - k) : rr(x0 + k, k, w - 2 * k, h - 2 * k, Math.max(0, 3 - k / 4)));
    const parts = [];
    const fringe = [];
    if (oval) {
        for (let a = -0.6; a <= 0.6; a += 0.05) {
            [0, Math.PI].forEach((base) => {
                const [px, py] = polar(cx, cy, 1, base + a);
                const dx = px - cx;
                const dy = py - cy;
                fringe.push(`M${f(cx + dx * (w / 2 - 1))} ${f(cy + dy * (h / 2 - 1))}l${f(dx * fringeSize)} ${f(dy * fringeSize * 0.6)}`);
            });
        }
    } else {
        for (let y = 2; y < h - 1; y += 2.2) fringe.push(`M${x0} ${f(y)}h${-fringeSize}M${x0 + w} ${f(y)}h${fringeSize}`);
    }
    parts.push(stroke(fringe.join(''), palette.fringe, 1, 0.95));
    const outer = inset(0);
    parts.push(`<path d="${outer}" fill="${palette.border}"/>`);
    const field = inset(14);
    parts.push(`<path d="${field}" fill="${radial(pen, [[0, palette.fieldLight], [0.7, palette.field], [1, mix(palette.field, '#000000', 0.25)]])}"/>`);
    const id = pen.id('p');
    pen.defs.push(`<pattern id="${id}" patternUnits="userSpaceOnUse" width="9" height="9"><path d="M4.5 1L8 4.5L4.5 8L1 4.5Z" fill="none" stroke="${palette.ornament}" stroke-width="0.5" opacity="0.5"/><circle cx="4.5" cy="4.5" r="0.7" fill="${palette.ornament}" opacity="0.6"/></pattern>`);
    parts.push(fill(field, `url(#${id})`, 0.55));
    parts.push(outline(inset(3.5), 0.9, palette.ornament) + outline(inset(12.5), 0.9, palette.ornament) + outline(inset(15.5), 0.6, palette.ornament, 0.8));
    const motifs = [];
    if (oval) {
        const count = Math.round((Math.PI * (w + h) / 2) / 11);
        for (let i = 0; i < count; ++i) {
            const a = (i / count) * TAU;
            const [px, py] = [cx + (w / 2 - 8) * Math.cos(a), cy + (h / 2 - 8) * Math.sin(a)];
            motifs.push(i % 2 ? `M${f(px - 2.6)} ${f(py)}L${f(px)} ${f(py - 2.6)}L${f(px + 2.6)} ${f(py)}L${f(px)} ${f(py + 2.6)}Z` : `M${f(px - 1.2)} ${f(py)}a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0`);
        }
    } else {
        const along = (from, to, fixed, horizontal) => {
            const count = Math.round((to - from) / 11);
            for (let i = 0; i < count; ++i) {
                const t = from + ((i + 0.5) / count) * (to - from);
                const [px, py] = horizontal ? [t, fixed] : [fixed, t];
                motifs.push(i % 2 ? `M${f(px - 2.6)} ${f(py)}L${f(px)} ${f(py - 2.6)}L${f(px + 2.6)} ${f(py)}L${f(px)} ${f(py + 2.6)}Z` : `M${f(px - 1.2)} ${f(py)}a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0`);
            }
        };
        along(x0 + 8, x0 + w - 8, 8, true);
        along(x0 + 8, x0 + w - 8, h - 8, true);
        along(16, h - 16, x0 + 8, false);
        along(16, h - 16, x0 + w - 8, false);
    }
    parts.push(`<path d="${motifs.join('')}" fill="${palette.ornament}" opacity="0.9"/>`);
    const centers = Array.from({ length: medallions }, (_, i) => [x0 + (w * (i + 1)) / (medallions + 1), cy]);
    const mw = Math.min(w / (medallions + 1) * 0.5, w * 0.2);
    const mh = h * 0.27;
    centers.forEach(([mx, my]) => {
        const lozenge = oval ? ell(mx, my, mw, mh) : poly([[mx - mw, my], [mx, my - mh], [mx + mw, my], [mx, my + mh]]);
        parts.push(`<path d="${lozenge}" fill="${palette.border}" stroke="${palette.ornament}" stroke-width="1.1"/>`);
        const petals = Array.from({ length: 8 }, (_, i) => `<ellipse cx="${f(mx)}" cy="${f(my - mh * 0.28)}" rx="${f(mh * 0.1)}" ry="${f(mh * 0.26)}" fill="${palette.ornament}" transform="rotate(${i * 45} ${f(mx)} ${f(my)})"/>`).join('');
        parts.push(petals + `<circle cx="${f(mx)}" cy="${f(my)}" r="${f(mh * 0.16)}" fill="${palette.field}" stroke="${palette.ornament}" stroke-width="0.8"/>`);
        const s = mh * 0.9;
        const scrolls = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => `M${f(mx + sx * (mw + 2))} ${f(my)}C${f(mx + sx * (mw + s * 0.6))} ${f(my + sy * s * 0.1)} ${f(mx + sx * (mw + s * 0.5))} ${f(my + sy * s * 0.7)} ${f(mx + sx * (mw + s * 0.1))} ${f(my + sy * s * 0.55)}`
            + `C${f(mx + sx * (mw - s * 0.1))} ${f(my + sy * s * 0.45)} ${f(mx + sx * (mw + s * 0.1))} ${f(my + sy * s * 0.3)} ${f(mx + sx * (mw + s * 0.25))} ${f(my + sy * s * 0.38)}`).join('');
        parts.push(stroke(scrolls, palette.ornament, 1.1, 0.9));
    });
    if (!oval) {
        [[x0 + 15.5, 15.5, 1, 1], [x0 + w - 15.5, 15.5, -1, 1], [x0 + 15.5, h - 15.5, 1, -1], [x0 + w - 15.5, h - 15.5, -1, -1]].forEach(([px, py, sx, sy]) => {
            const r = Math.min(w, h) * 0.16;
            parts.push(`<path d="M${f(px)} ${f(py)}h${f(sx * r)}A${f(r)} ${f(r)} 0 0 ${sx * sy > 0 ? 1 : 0} ${f(px)} ${f(py + sy * r)}Z" fill="${palette.border}" stroke="${palette.ornament}" stroke-width="0.8"/>`);
        });
    }
    parts.push(clip(pen, outer, dabs(pen, [0, 0, w + 2 * x0, h], '#000000', Math.round(w * h / 300), { length: 8, width: 3, opacity: 0.06 })
        + dabs(pen, [0, 0, w + 2 * x0, h], '#ffffff', Math.round(w * h / 400), { length: 8, width: 3, opacity: 0.05 })));
    parts.push(outline(outer, THIN, mix(palette.border, '#000000', 0.5)));
    return parts.join('');
}

const RUGS = {
    red: { field: '#9c2a25', fieldLight: '#c0443a', border: '#5e1613', ornament: '#e2b552', fringe: '#efe3c4' },
    blue: { field: '#2f4f7d', fieldLight: '#4a6fa3', border: '#e8dcc0', ornament: '#b0402e', fringe: '#efe3c4' },
    green: { field: '#3f6a3a', fieldLight: '#5c8a4f', border: '#26401f', ornament: '#e2b552', fringe: '#e8dcbc' },
    purple: { field: '#5a2f6a', fieldLight: '#7c4a8e', border: '#2e1638', ornament: '#e2b552', fringe: '#e2b552' },
};

function ragRug(pen, w, h) {
    const colors = ['#8a5a3a', '#c9a35e', '#8e3a2e', '#5a6f82', '#d9ccb0', '#6a7a4a'];
    const x0 = 6;
    const d = rr(x0, 0, w, h, 4);
    const stripes = [];
    let x = x0;
    while (x < x0 + w) {
        const sw = pen.between(5, 14);
        stripes.push(`<rect x="${f(x)}" y="0" width="${f(sw + 0.5)}" height="${h}" fill="${colors[Math.floor(pen.random() * colors.length)]}"/>`);
        x += sw;
    }
    const texture = [];
    for (let y = 2; y < h; y += 3) texture.push(`M${x0} ${y}H${x0 + w}`);
    const fringe = [];
    for (let y = 3; y < h - 2; y += 3) fringe.push(`M${x0} ${y}h-5M${x0 + w} ${y}h5`);
    return stroke(fringe.join(''), '#e8dcbc', 1, 0.9)
        + clip(pen, d, stripes.join('') + stroke(texture.join(''), '#000', 0.7, 0.12, ' stroke-dasharray="3 2"') + dabs(pen, [x0, 0, w, h], '#fff', 30, { opacity: 0.08, width: 3 }))
        + outline(d, THIN, '#3a2a1a');
}

function braidedRug(pen, rx, ry) {
    const colors = ['#8a5a3a', '#b8873e', '#6a3a2a', '#9a8a6a', '#5a6a4a'];
    const c = [rx, ry];
    const parts = [];
    for (let k = 0; k * 6 < ry; ++k) {
        const color = colors[k % colors.length];
        const [a, b] = [rx - k * 6 - 3, ry - k * 6 - 3];
        if (b <= 2) break;
        parts.push(`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${f(a)}" ry="${f(b)}" fill="none" stroke="${color}" stroke-width="6.4"/>`);
        parts.push(`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${f(a)}" ry="${f(b)}" fill="none" stroke="#000" stroke-width="5" stroke-dasharray="1.2 2.2" opacity="0.22"/>`);
    }
    parts.push(`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${f(rx - 3 - Math.floor(ry / 6) * 6 + 6)}" ry="3" fill="${colors[0]}"/>`);
    return parts.join('') + outline(ell(rx, ry, rx, ry), THIN, '#3a2a1a');
}

function bearRug(pen) {
    const outlinePoints = [[100, 8], [112, 14], [116, 30], [130, 34], [168, 20], [184, 28], [168, 44], [146, 54], [150, 92], [160, 116], [186, 132], [176, 144], [150, 134],
        [124, 122], [108, 138], [100, 148], [92, 138], [76, 122], [50, 134], [24, 144], [14, 132], [40, 116], [50, 92], [54, 54], [32, 44], [16, 28], [32, 20], [70, 34], [84, 30], [88, 14]];
    const d = smooth(outlinePoints);
    const tone = { light: '#8a6a4c', mid: '#5e4430', dark: '#3a291c' };
    const strokes = Array.from({ length: 420 }, () => {
        const x = pen.between(14, 186);
        const y = pen.between(10, 146);
        const a = Math.atan2(y - 80, x - 100) + pen.jitter(0.4);
        const l = pen.between(3, 6);
        return `M${f(x)} ${f(y)}l${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}`;
    });
    const parts = [`<path d="${d}" fill="${radial(pen, [[0, tone.light], [0.7, tone.mid], [1, tone.dark]])}" stroke="${INK}" stroke-width="${THIN}"/>`];
    parts.push(clip(pen, d, stroke(strokes.slice(0, 210).join(''), tone.dark, 1, 0.6) + stroke(strokes.slice(210).join(''), '#b08a62', 0.8, 0.5)));
    parts.push(`<path d="${ell(100, 26, 12, 13)}" fill="${tone.mid}" stroke="${INK}" stroke-width="0.8"/>` + `<path d="${ell(100, 18, 6, 6.5)}" fill="#a08060"/>`
        + dot(100, 13, 2.4, '#1a120c') + dot(94, 27, 1.4, '#1a120c') + dot(106, 27, 1.4, '#1a120c') + dot(91, 16, 2.6, tone.dark) + dot(109, 16, 2.6, tone.dark));
    const claws = [[184, 28], [186, 132], [14, 132], [16, 28]].map(([x, y]) => ring(x, y, 4, 4.5, 4.5, Math.atan2(y - 80, x - 100) - 0.6, Math.atan2(y - 80, x - 100) + 0.6)
        .map(([px, py]) => `M${f(px)} ${f(py)}l${f((px - x) * 0.5)} ${f((py - y) * 0.5)}`).join('')).join('');
    parts.push(stroke(claws, '#efe3c4', 1.2));
    return parts.join('');
}

function sheepskin(pen) {
    const d = blob(pen, 55, 40, 52, 36, 16, 0.12);
    const curls = Array.from({ length: 140 }, () => {
        const x = pen.between(6, 104);
        const y = pen.between(6, 74);
        return `M${f(x)} ${f(y)}a2 2 0 1 1 2.6 1.4`;
    }).join('');
    return `<path d="${d}" fill="${radial(pen, [[0, '#fbf6ea'], [0.75, '#e8dcc4'], [1, '#c4b59a']])}" stroke="${INK}" stroke-width="${THIN}"/>`
        + clip(pen, d, stroke(curls, '#b9a888', 0.7, 0.7));
}

function floorCushion(pen, tone, round = false) {
    const d = round ? ell(32, 32, 28) : rr(4, 4, 56, 56, 10);
    const tassels = round ? '' : [[5, 5], [59, 5], [5, 59], [59, 59]].map(([x, y]) => dot(x, y, 2.4, GOLD) + stroke(`M${x} ${y}l${x < 32 ? -3 : 3} ${y < 32 ? -3 : 3}`, GOLD_DARK, 1.2)).join('');
    return tassels + cushion(pen, d, [4, 4, 56, 56], tone) + outline(round ? ell(32, 32, 24) : rr(8, 8, 48, 48, 8), 0.8, GOLD, 0.9);
}

// Beds (head at the top)

function bed(pen, w, h, tone, blanket, { pillows = 1, quilt = 'diamond' } = {}) {
    const parts = [wood(pen, rr(0, 0, w, h, 4), [0, 0, w, h], tone, { dir: 'y' })];
    parts.push(cloth(pen, rr(5, 12, w - 10, h - 21, 6), [5, 12, w - 10, h - 21], CLOTH.linen, { folds: 2 }));
    const pw = (w - 20 - (pillows - 1) * 6) / pillows;
    for (let i = 0; i < pillows; ++i) {
        const x = 10 + i * (pw + 6);
        const d = rr(x, 18, pw, 30, 11);
        parts.push(castShadow(pen, d, { blur: 1.4, opacity: 0.3 }) + cloth(pen, d, [x, 18, pw, 30], CLOTH.white, { dir: 'x', folds: 2 })
            + stroke(`M${f(x + 6)} 33Q${f(x + pw / 2)} ${f(30 + pen.jitter(2))} ${f(x + pw - 6)} 33`, CLOTH.white.dark, 1, 0.7));
    }
    const top = 62;
    const blanketShape = rr(3, top, w - 6, h - top - 9, 6);
    const id = pen.id('p');
    pen.defs.push(quilt === 'diamond'
        ? `<pattern id="${id}" patternUnits="userSpaceOnUse" width="16" height="16"><path d="M0 0L16 16M16 0L0 16" stroke="${blanket.dark}" stroke-width="0.8" opacity="0.5"/></pattern>`
        : `<pattern id="${id}" patternUnits="userSpaceOnUse" width="22" height="22"><rect width="22" height="22" fill="none" stroke="${blanket.dark}" stroke-width="0.8" opacity="0.6"/><rect x="11" y="11" width="11" height="11" fill="${blanket.light}" opacity="0.18"/></pattern>`);
    parts.push(castShadow(pen, blanketShape, { dx: 0, dy: -1.5, blur: 2, opacity: 0.3 }));
    parts.push(cloth(pen, blanketShape, [3, top, w - 6, h - top - 9], blanket, { folds: 3, extra: fill(blanketShape, `url(#${id})`) }));
    const hem = rr(3, top, w - 6, 14, 5);
    parts.push(castShadow(pen, hem, { dx: 0, dy: 2, blur: 1.5, opacity: 0.35 }) + cloth(pen, hem, [3, top, w - 6, 14], CLOTH.linen, { dir: 'x', folds: 1 }));
    const drapes = [];
    for (let y = top + 24; y < h - 16; y += 18) drapes.push(`M3 ${y}q4 3 2 7M${w - 3} ${y + 8}q-4 3 -2 7`);
    parts.push(stroke(drapes.join(''), blanket.dark, 1.2, 0.5));
    parts.push(wood(pen, rr(0, 0, w, 13, 3), [0, 0, w, 13], tone, { dir: 'x', bevelSize: 1 }));
    parts.push(wood(pen, rr(0, h - 8, w, 8, 3), [0, h - 8, w, 8], tone, { dir: 'x', bevelSize: 0.8, knots: 0 }));
    parts.push(post(pen, 6, 6.5, 6.5, tone), post(pen, w - 6, 6.5, 6.5, tone), post(pen, 5, h - 4.5, 5, tone), post(pen, w - 5, h - 4.5, 5, tone));
    return parts.join('');
}

function canopyBed(pen) {
    const parts = [group(bed(pen, 160, 210, WOOD.mahogany, CLOTH.red, { pillows: 2, quilt: 'square' }), 'translate(12 8)')];
    const rails = [rr(4, 4, 176, 5, 2), rr(4, 217, 176, 5, 2), rr(4, 4, 5, 218, 2), rr(175, 4, 5, 218, 2)];
    parts.push(rails.map((d) => shape(d, WOOD.mahogany.dark, 0.8)).join(''));
    [[6, 6], [178, 6], [6, 220], [178, 220]].forEach(([x, y]) => {
        const sx = x < 90 ? 1 : -1;
        const sy = y < 110 ? 1 : -1;
        const curtain = smooth([[x + sx * 4, y - sy * 3], [x + sx * 40, y - sy * 2], [x + sx * 34, y + sy * 8], [x + sx * 10, y + sy * 9], [x + sx * 9, y + sy * 40], [x - sx * 3, y + sy * 34]]);
        parts.push(cloth(pen, curtain, [Math.min(x, x + sx * 40), Math.min(y, y + sy * 40), 40, 40], CLOTH.red, { folds: 3 }));
        parts.push(stroke(`M${x + sx * 10} ${y + sy * 3}Q${x + sx * 22} ${y + sy * 6} ${x + sx * 34} ${y + sy * 3}M${x + sx * 3} ${y + sy * 10}Q${x + sx * 6} ${y + sy * 22} ${x + sx * 4} ${y + sy * 34}`, GOLD, 1, 0.8));
        parts.push(post(pen, x, y, 7.5, WOOD.mahogany) + ball(pen, x, y, 3, METAL.gold, 0.6));
    });
    return parts.join('');
}

function bunkBed(pen) {
    return bed(pen, 96, 200, WOOD.pine, CLOTH.wool, { quilt: 'square' })
        + wood(pen, rr(90, 30, 7, 120, 2), [90, 30, 7, 120], WOOD.pine, { dir: 'y', line: THIN, knots: 0 })
        + wood(pen, rr(98, 140, 5, 56, 1.5), [98, 140, 5, 56], WOOD.pine, { dir: 'y', line: THIN, knots: 0 })
        + wood(pen, rr(110, 140, 5, 56, 1.5), [110, 140, 5, 56], WOOD.pine, { dir: 'y', line: THIN, knots: 0 })
        + [148, 162, 176, 190].map((y) => shape(rr(97, y, 19, 4, 1.5), WOOD.pine.mid, 0.8)).join('');
}

function strawBedding(pen) {
    const mat = blob(pen, 50, 95, 48, 93, 18, 0.05);
    const blanket = smooth([[6, 96], [40, 88], [84, 100], [96, 130], [90, 176], [50, 186], [10, 176], [4, 140]]);
    return `<path d="${mat}" fill="${STRAW.mid}" stroke="${INK}" stroke-width="${THIN}"/>`
        + clip(pen, mat, strawBed(pen, [0, 0, 100, 190], 260))
        + cloth(pen, rr(22, 14, 56, 26, 10), [22, 14, 56, 26], CLOTH.linen, { dir: 'x', folds: 2 })
        + cloth(pen, blanket, [4, 88, 92, 98], CLOTH.wool, { folds: 5 })
        + stroke('M12 120 Q40 112 70 124 M20 150 Q50 140 88 152', CLOTH.wool.dark, 1.6, 0.6);
}

function cot(pen) {
    const parts = [];
    [6, 184].forEach((y) => parts.push(wood(pen, rr(0, y - 3, 80, 6, 2), [0, y - 3, 80, 6], WOOD.oak, { dir: 'x', line: THIN, knots: 0 })));
    const canvas = rr(7, 6, 66, 178, 2);
    parts.push(cloth(pen, canvas, [7, 6, 66, 178], { light: '#d6c69c', mid: '#b5a375', dark: '#7f7150' }, { folds: 3 }));
    parts.push(clip(pen, canvas, `<rect x="7" y="6" width="66" height="178" fill="${linear(pen, [[0, '#000', 0.15], [0.5, '#000', 0], [1, '#000', 0.2]], [0, 0, 1, 0])}"/>`));
    [5, 75].forEach((x) => parts.push(log(pen, x, 0, x, 190, 3.6, { bark: WOOD.oak.mid, end: WOOD.oak.light })));
    parts.push(cloth(pen, rr(12, 140, 56, 28, 4), [12, 140, 56, 28], CLOTH.green, { dir: 'x', folds: 2 }) + stroke('M12 152H68', CLOTH.green.dark, 1, 0.6));
    return parts.join('');
}

function hospitalBed(pen) {
    const parts = [metal(pen, rr(0, 0, 100, 204, 6), METAL.pewter, { line: LINE })];
    parts.push(cloth(pen, rr(6, 8, 88, 190, 6), [6, 8, 88, 190], CLOTH.white, { folds: 2 }));
    parts.push(cloth(pen, rr(16, 16, 68, 28, 10), [16, 16, 68, 28], CLOTH.white, { dir: 'x', folds: 2 }));
    const blanket = rr(4, 64, 92, 132, 4);
    parts.push(castShadow(pen, blanket, { dx: 0, dy: -1.5, blur: 2, opacity: 0.25 }) + cloth(pen, blanket, [4, 64, 92, 132], { light: '#c7d8e6', mid: '#9db6cc', dark: '#6a8299' }, { folds: 2 }));
    parts.push(cloth(pen, rr(4, 64, 92, 12, 3), [4, 64, 92, 12], CLOTH.white, { dir: 'x', folds: 0 }));
    parts.push(metal(pen, rr(0, 0, 100, 8, 4), METAL.steel, { line: THIN }) + metal(pen, rr(0, 197, 100, 7, 3.5), METAL.steel, { line: THIN }));
    parts.push(`<rect x="38" y="196" width="24" height="10" fill="${PAPER.light}" stroke="${INK}" stroke-width="0.7"/>` + writing(pen, 41, 199, 18, 6, 1.8));
    return parts.join('');
}

// Trade furniture

function anvil(pen) {
    const parts = [post(pen, 42, 26, 25, WOOD.oak)];
    parts.push(`<circle cx="42" cy="26" r="18" fill="none" stroke="${WOOD.oak.grain}" stroke-width="0.6" opacity="0.5"/><circle cx="42" cy="26" r="11" fill="none" stroke="${WOOD.oak.grain}" stroke-width="0.6" opacity="0.5"/>`);
    parts.push(metal(pen, rr(24, 13, 40, 26, 5), METAL.iron, { line: THIN }));
    const top = 'M2 26 Q16 17 30 16 H78 V36 H30 Q16 35 2 26 Z';
    parts.push(metal(pen, top, METAL.steel, { line: LINE, vector: [0, 0, 0, 1] }));
    parts.push(stroke('M32 19H76', '#ffffff', 1.2, 0.7) + stroke('M30 16 V36', METAL.steel.dark, 0.8, 0.8));
    parts.push(`<rect x="68" y="22" width="5" height="5" fill="#1a1512"/>` + dot(61, 24.5, 1.6, '#1a1512'));
    parts.push(stroke('M8 44 L30 40', INK, 4) + stroke('M8 44 L30 40', WOOD.oak.mid, 2.4) + metal(pen, rr(26, 35, 9, 9, 1.5), METAL.iron, { line: 0.8 }));
    return parts.join('');
}

function forge(pen) {
    const parts = [];
    const bricks = [];
    for (let y = 0; y < 120; y += 15) {
        for (let x = (y / 15) % 2 ? -12 : 0; x < 160; x += 24) bricks.push([Math.max(0, x), y, Math.min(24, 160 - Math.max(0, x), x + 24), 15]);
    }
    const body = rr(0, 0, 160, 120, 6);
    const brickFill = linear(pen, [[0, STONE.brick.light], [0.6, STONE.brick.mid], [1, STONE.brick.dark]]);
    const brickShapes = bricks.map(([x, y, w, h]) => `<path d="${rr(x + 0.7, y + 0.7, w - 1.4, h - 1.4, 2)}" fill="${pen.random() < 0.3 ? STONE.brick.mid : brickFill}"${pen.random() < 0.25 ? ' opacity="0.85"' : ''}/>`).join('');
    parts.push(clip(pen, body, `<path d="${body}" fill="#d9c2a0"/>` + brickShapes + dabs(pen, [0, 0, 160, 120], '#000', 60, { length: 3, opacity: 0.12 })
        + stroke(bricks.map(([x, y, w]) => `M${x + 1.5} ${y + 1.6}H${x + w - 2}`).join(''), '#f0b08a', 0.8, 0.5)));
    parts.push(outline(body, LINE));
    const pot = rr(36, 28, 88, 62, 14);
    parts.push(`<path d="${pot}" fill="#1d1410" stroke="${INK}" stroke-width="${LINE}"/>`);
    parts.push(clip(pen, pot, embers(pen, 80, 60, 40, 26, 26)));
    parts.push(stroke('M28 102 L70 72 M30 106 L72 78', INK, 3) + stroke('M28 102 L70 72 M30 106 L72 78', METAL.iron.light, 1.4) + dot(48, 89, 2.2, METAL.iron.dark));
    const bellows = 'M160 46 L190 30 Q204 60 190 90 L160 74 Z';
    parts.push(wood(pen, bellows, [160, 30, 44, 60], WOOD.walnut, { dir: 'x', line: LINE }));
    parts.push(cloth(pen, 'M164 50 L186 38 Q196 60 186 82 L164 70 Z', [164, 38, 32, 44], CLOTH.leather, { dir: 'y', folds: 3 }));
    parts.push(stroke('M200 60 H214', INK, 4) + stroke('M200 60 H214', WOOD.oak.mid, 2.4));
    parts.push(metal(pen, rr(120, 56, 42, 8, 3), METAL.iron, { line: THIN }));
    return { body: parts.join(''), over: flames(pen, 80, 60, 18, 7, 6) + glow(pen, 80, 60, 70, FIRE.orange, 0.45) };
}

function grindstone(pen) {
    const parts = [];
    [6, 64].forEach((x) => parts.push(wood(pen, rr(x, 4, 10, 56, 2), [x, 4, 10, 56], WOOD.oak, { dir: 'y', line: THIN })));
    parts.push(wood(pen, rr(6, 26, 68, 10, 2), [6, 26, 68, 10], WOOD.oak, { dir: 'x', line: THIN, knots: 0 }));
    parts.push(stroke('M0 31 H82', INK, 3.6) + stroke('M0 31 H82', METAL.iron.light, 1.8));
    parts.push(stroke('M0 31 V44 H-6', INK, 3.4) + stroke('M0 31 V44 H-6', METAL.iron.light, 1.6));
    const wheel = rr(30, 2, 20, 58, 8);
    parts.push(`<path d="${wheel}" fill="${linear(pen, [[0, STONE.grey.dark], [0.35, STONE.grey.light], [0.6, STONE.grey.mid], [1, STONE.grey.dark]], [0, 0, 1, 0])}" stroke="${INK}" stroke-width="${LINE}"/>`);
    parts.push(clip(pen, wheel, dabs(pen, [30, 2, 20, 58], '#ffffff', 25, { length: 2, opacity: 0.3 }) + stroke('M30 10 H50 M30 20 H50 M30 42 H50 M30 52 H50', STONE.grey.dark, 0.6, 0.6)));
    return parts.join('');
}

function workbench(pen, kind) {
    const parts = [wood(pen, rr(0, 0, 200, 70, 3), [0, 0, 200, 70], WOOD.oak, { dir: 'x', planks: 3 })];
    parts.push([30, 60, 90, 120].map((x) => `<rect x="${x}" y="8" width="3" height="3" fill="#2a1a10"/>`).join(''));
    if (kind === 'carpenter') {
        parts.push(wood(pen, rr(176, 20, 24, 34, 2), [176, 20, 24, 34], WOOD.walnut, { dir: 'y', line: THIN }) + stroke('M188 54 V68', INK, 3) + stroke('M182 66 H194', METAL.iron.mid, 2.4));
        const saw = 'M20 44 L70 40 L72 56 L22 58 Z';
        parts.push(castShadow(pen, saw, { blur: 1 }) + metal(pen, saw, METAL.steel, { line: 0.8 }) + stroke('M22 58 L72 56', METAL.steel.dark, 1, 0.8, ' stroke-dasharray="1 1"'));
        parts.push(shape(rr(70, 40, 16, 16, 5), WOOD.walnut.mid, 0.8) + `<path d="${rr(74, 44, 8, 8, 3)}" fill="#3a2a1a"/>`);
        parts.push(shadowed(pen, rr(100, 34, 30, 14, 4), wood(pen, rr(100, 34, 30, 14, 4), [100, 34, 30, 14], WOOD.pine, { dir: 'x', line: 0.8, knots: 0 }) + `<rect x="112" y="37" width="3" height="8" fill="#2a2a2a"/>`));
        parts.push(stroke('M140 20 L162 36', INK, 3.4) + stroke('M140 20 L162 36', WOOD.oak.light, 2) + metal(pen, rr(134, 12, 14, 7, 2), METAL.iron, { line: 0.8 }));
        parts.push(stroke(Array.from({ length: 9 }, () => {
            const x = pen.between(90, 170);
            const y = pen.between(48, 66);
            return `M${f(x)} ${f(y)}a3 3 0 1 1 3 3`;
        }).join(''), '#f0d49a', 1.4, 0.9));
    } else if (kind === 'leather') {
        const hide = blob(pen, 70, 34, 46, 24, 12, 0.14);
        parts.push(castShadow(pen, hide, { blur: 1 }) + cloth(pen, hide, [24, 10, 92, 48], CLOTH.leather, { folds: 2 }));
        parts.push(stroke('M40 30 Q70 20 100 32', '#f2e6cb', 0.8, 0.8, ' stroke-dasharray="3 2"'));
        parts.push(metal(pen, 'M130 20 A10 10 0 0 1 150 20 Z', METAL.steel, { line: 0.8 }) + shape(rr(137, 8, 6, 12, 2), WOOD.walnut.mid, 0.7));
        [[160, 44, CLOTH.cream], [172, 48, CLOTH.red], [166, 58, CLOTH.ochre]].forEach(([x, y, t]) => parts.push(ball(pen, x, y, 4, t, 0.7) + dot(x, y, 1, '#3a2a1a')));
        [[30, 58, 110, 60], [34, 63, 104, 66]].forEach(([x1, y1, x2, y2]) => parts.push(stroke(`M${x1} ${y1}L${x2} ${y2}`, INK, 3.6) + stroke(`M${x1} ${y1}L${x2} ${y2}`, CLOTH.leather.light, 2.2)));
    } else {
        const fabric = rr(16, 10, 110, 50, 2);
        parts.push(castShadow(pen, fabric, { blur: 1 }) + cloth(pen, fabric, [16, 10, 110, 50], CLOTH.blue, { dir: 'x', folds: 3 }));
        parts.push(stroke('M30 20 Q50 30 46 52 M70 18 L110 18 L106 50', '#ffffff', 0.9, 0.8, ' stroke-dasharray="2 2"'));
        parts.push(stroke('M140 30 L160 44 M140 44 L160 30', INK, 3) + stroke('M140 30 L160 44 M140 44 L160 30', METAL.steel.mid, 1.6) + `<circle cx="136" cy="27" r="4" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="136" cy="47" r="4" fill="none" stroke="${INK}" stroke-width="2"/>`);
        parts.push(ball(pen, 178, 24, 8, CLOTH.red, 0.8) + [[-3, -3], [3, -2], [0, 3], [-4, 2]].map(([dx, dy]) => dot(178 + dx, 24 + dy, 0.9, METAL.steel.light)).join(''));
        parts.push(stroke('M120 62 Q150 54 170 64 Q186 70 196 58', INK, 3.2) + stroke('M120 62 Q150 54 170 64 Q186 70 196 58', '#e8c95a', 2.2));
        [[150, 58, CLOTH.green], [186, 44, CLOTH.cream]].forEach(([x, y, t]) => parts.push(ball(pen, x, y, 4, t, 0.7) + dot(x, y, 1, '#3a2a1a')));
    }
    return parts.join('');
}

function loom(pen) {
    const parts = [];
    [[0, 0, 10, 92, 'y'], [140, 0, 10, 92, 'y']].forEach(([x, y, w, h, dir]) => parts.push(wood(pen, rr(x, y, w, h, 2), [x, y, w, h], WOOD.walnut, { dir, line: THIN })));
    const warp = [];
    for (let x = 14; x < 136; x += 2.6) warp.push(`M${f(x)} 10V60`);
    parts.push(stroke(warp.join(''), '#efe3c4', 0.8, 0.9));
    const woven = rr(12, 58, 126, 22, 1);
    parts.push(cloth(pen, woven, [12, 58, 126, 22], CLOTH.red, { dir: 'x', folds: 0, sheen: 0 }));
    parts.push(clip(pen, woven, stroke('M12 64H138M12 72H138', GOLD, 1.6, 0.8) + stroke(Array.from({ length: 40 }, (_, i) => `M${12 + i * 3.2} 58v22`).join(''), '#000', 0.5, 0.15)));
    parts.push(wood(pen, rr(0, 0, 150, 10, 2), [0, 0, 150, 10], WOOD.walnut, { dir: 'x', line: THIN }));
    parts.push(wood(pen, rr(4, 40, 142, 6, 2), [4, 40, 142, 6], WOOD.oak, { dir: 'x', line: THIN, knots: 0 }));
    parts.push(wood(pen, rr(0, 80, 150, 12, 3), [0, 80, 150, 12], WOOD.walnut, { dir: 'x', line: THIN }));
    parts.push(wood(pen, rr(30, 98, 90, 14, 3), [30, 98, 90, 14], WOOD.oak, { dir: 'x', line: THIN }));
    parts.push(shadowed(pen, ell(70, 50, 10, 3), `<ellipse cx="70" cy="50" rx="12" ry="3" fill="${WOOD.pine.mid}" stroke="${INK}" stroke-width="0.7"/>` + `<ellipse cx="70" cy="50" rx="5" ry="2.6" fill="${CLOTH.red.mid}"/>`));
    return parts.join('');
}

function spinningWheel(pen) {
    const parts = [wood(pen, 'M4 34 Q4 24 16 24 H70 Q80 24 80 34 Q80 42 70 42 H16 Q4 42 4 34 Z', [4, 24, 76, 18], WOOD.oak, { dir: 'x' })];
    [[10, 46], [70, 46], [40, 14]].forEach(([x, y]) => parts.push(post(pen, x, y, 3.4, WOOD.walnut)));
    const wheel = ell(28, 32, 9, 28);
    const spokes = ring(28, 32, 10, 8, 27).map(([x, y]) => `M28 32L${f(x)} ${f(y)}`).join('');
    parts.push(`<path d="${wheel}" fill="none" stroke="${INK}" stroke-width="5"/>` + `<path d="${wheel}" fill="none" stroke="${WOOD.walnut.mid}" stroke-width="3.2"/>`);
    parts.push(stroke(spokes, WOOD.walnut.dark, 1.2));
    parts.push(ball(pen, 28, 32, 3.2, WOOD.walnut));
    parts.push(stroke('M28 6 L62 30', '#efe3c4', 0.6, 0.9));
    parts.push(shape(rr(56, 26, 16, 8, 3), WOOD.pine.mid, 0.8) + `<ellipse cx="64" cy="30" rx="5" ry="4" fill="#f4ead2" stroke="${INK}" stroke-width="0.6"/>`);
    parts.push(`<path d="${blob(pen, 78, 14, 11, 9, 10, 0.2)}" fill="#f6f0e2" stroke="#b9ab90" stroke-width="0.8"/>` + stroke('M70 14 Q78 8 86 16 M72 18 Q80 12 84 20', '#cfc3aa', 0.8));
    return parts.join('');
}

function alchemyTable(pen) {
    const parts = [wood(pen, rr(0, 0, 160, 80, 3), [0, 0, 160, 80], WOOD.ebony, { dir: 'x', planks: 3 })];
    parts.push(shadowed(pen, rr(96, 30, 44, 34, 2), bookOpen(pen, 118, 47, 44, 32)));
    const still = ell(40, 26, 13);
    parts.push(castShadow(pen, still, { blur: 1.4 }) + metal(pen, still, METAL.copper, { line: THIN }) + `<circle cx="40" cy="26" r="5" fill="${METAL.copper.dark}" stroke="${INK}" stroke-width="0.6"/>`);
    parts.push(stroke('M44 21 Q64 6 78 22', INK, 3) + stroke('M44 21 Q64 6 78 22', METAL.copper.light, 1.6));
    parts.push(shadowed(pen, ell(80, 26, 8), flask(pen, 80, 26, 8, GLASS.green)));
    [[18, 58, 6, GLASS.purple], [34, 64, 5, GLASS.red], [62, 60, 7, GLASS.blue], [148, 14, 5, GLASS.amber]].forEach(([x, y, r, c]) => parts.push(shadowed(pen, ell(x, y, r), flask(pen, x, y, r, c))));
    parts.push(shadowed(pen, ell(84, 58, 8), ball(pen, 84, 58, 8, STONE.grey) + `<circle cx="84" cy="58" r="5" fill="#7a6a5a"/>` + stroke('M84 58 L96 50', INK, 3.2) + stroke('M84 58 L96 50', STONE.grey.light, 1.8)));
    parts.push(stroke(Array.from({ length: 14 }, () => `M${f(pen.between(10, 90))} ${f(pen.between(40, 74))}l1 0.5`).join(''), '#c9b6ff', 1.2, 0.8));
    parts.push(candleTop(pen, 148, 66, 3.6));
    return {
        body: parts.join(''),
        over: glow(pen, 148, 66, 22, '#ffcf6b', 0.5) + flame(148, 65, 1.9) + glow(pen, 80, 26, 16, '#8dff7a', 0.4) + glow(pen, 18, 58, 12, '#d08bff', 0.4),
    };
}

function seerTable(pen) {
    const parts = [wood(pen, ell(55, 55, 55), [0, 0, 110, 110], WOOD.mahogany, { dir: 'y', planks: 4 })];
    parts.push(cloth(pen, ell(55, 55, 42), [13, 13, 84, 84], CLOTH.purple, { folds: 2 }));
    parts.push(outline(ell(55, 55, 38), 0.9, GOLD) + stroke(ring(55, 55, 12, 40).map(([x, y]) => `M${f(x)} ${f(y)}l${f((x - 55) * 0.05)} ${f((y - 55) * 0.05)}`).join(''), GOLD, 1));
    parts.push(metal(pen, ell(55, 55, 15), METAL.gold, { line: THIN }));
    parts.push(ball(pen, 55, 55, 12, { light: '#ffffff', mid: '#9ec9ff', dark: '#3a4f9a' }, 0.8) + `<ellipse cx="51" cy="51" rx="4" ry="2.4" fill="#ffffff" opacity="0.8" transform="rotate(-35 51 51)"/>`);
    [[30, 82, -20], [42, 88, 0], [54, 90, 18]].forEach(([x, y, a]) => parts.push(group(`<rect x="${x - 5}" y="${y - 7}" width="10" height="14" rx="1" fill="${PAPER.light}" stroke="${INK}" stroke-width="0.6"/>` + `<rect x="${x - 3.5}" y="${y - 5.5}" width="7" height="11" fill="none" stroke="${CLOTH.red.mid}" stroke-width="0.6"/>` + dot(x, y, 1.4, CLOTH.blue.mid), `rotate(${a} ${x} ${y})`)));
    const skull = `M78 26 Q78 16 86 16 Q94 16 94 26 Q94 32 90 33 L90 36 L82 36 L82 33 Q78 32 78 26 Z`;
    parts.push(shadowed(pen, skull, `<path d="${skull}" fill="${radial(pen, [[0, '#fbf6e8'], [1, '#cfc4a8']])}" stroke="${INK}" stroke-width="0.8"/>` + dot(83, 25, 2, '#2a2018') + dot(89, 25, 2, '#2a2018')));
    parts.push(candleTop(pen, 26, 30, 3.6));
    return { body: parts.join(''), over: glow(pen, 55, 55, 32, '#9ec9ff', 0.45) + glow(pen, 26, 30, 22, '#ffcf6b', 0.5) + flame(26, 29, 1.9) };
}

function bookOpen(pen, cx, cy, w, h) {
    const x = cx - w / 2;
    const y = cy - h / 2;
    const cover = rr(x - 1.5, y - 1.5, w + 3, h + 3, 2);
    const left = `M${f(cx)} ${f(y + 1)}Q${f(x + w * 0.25)} ${f(y - 1)} ${f(x)} ${f(y + 1)}V${f(y + h - 1)}Q${f(x + w * 0.25)} ${f(y + h - 3)} ${f(cx)} ${f(y + h)}Z`;
    const right = `M${f(cx)} ${f(y + 1)}Q${f(x + w * 0.75)} ${f(y - 1)} ${f(x + w)} ${f(y + 1)}V${f(y + h - 1)}Q${f(x + w * 0.75)} ${f(y + h - 3)} ${f(cx)} ${f(y + h)}Z`;
    const page = linear(pen, [[0, PAPER.light], [0.8, PAPER.mid], [1, PAPER.dark]], [0, 0, 1, 0]);
    const page2 = linear(pen, [[0, PAPER.dark], [0.2, PAPER.mid], [1, PAPER.light]], [0, 0, 1, 0]);
    return shape(cover, CLOTH.leather.mid, 0.8)
        + `<path d="${left}" fill="${page}" stroke="${INK}" stroke-width="0.6"/><path d="${right}" fill="${page2}" stroke="${INK}" stroke-width="0.6"/>`
        + writing(pen, x + 3, y + 5, w / 2 - 6, h - 9, 2.2) + writing(pen, cx + 3, y + 5, w / 2 - 6, h - 9, 2.2)
        + stroke(`M${f(cx)} ${f(y + 1)}V${f(y + h)}`, PAPER.dark, 1) + stroke(`M${f(cx + 2)} ${f(y + h - 2)}l2 6`, CLOTH.red.mid, 1.4);
}

function lectern(pen) {
    return post(pen, 30, 30, 10, WOOD.walnut)
        + wood(pen, rr(2, 8, 56, 42, 4), [2, 8, 56, 42], WOOD.walnut, { dir: 'x', planks: 2 })
        + wood(pen, rr(2, 44, 56, 6, 2), [2, 44, 56, 6], WOOD.ebony, { dir: 'x', line: THIN, knots: 0 })
        + shadowed(pen, rr(8, 13, 44, 30, 2), bookOpen(pen, 30, 28, 42, 28));
}

function altar(pen) {
    const parts = [stoneBlock(pen, rr(0, 6, 170, 76, 4), [0, 6, 170, 76], STONE.warm, { line: LINE })];
    parts.push(outline(rr(6, 12, 158, 64, 2), 0.8, STONE.warm.grain, 0.6));
    const cloth2 = rr(56, 0, 58, 88, 1);
    parts.push(castShadow(pen, cloth2, { blur: 1.2, opacity: 0.3 }) + cloth(pen, cloth2, [56, 0, 58, 88], CLOTH.white, { folds: 2 }));
    parts.push(outside(pen, rr(0, 6, 170, 76, 4), fill(cloth2, '#000', 0.18)));
    parts.push(stroke('M60 0V88M110 0V88', GOLD, 1.6) + stroke('M85 30V54M73 40H97', GOLD, 3));
    parts.push(shadowed(pen, ell(85, 64, 8), ball(pen, 85, 64, 8, METAL.gold) + `<circle cx="85" cy="64" r="5" fill="#6a1420"/>`));
    parts.push(shadowed(pen, rr(64, 14, 42, 22, 2), bookOpen(pen, 85, 24, 38, 20)));
    const candles = [[22, 26], [148, 26], [22, 62], [148, 62]];
    parts.push(candles.map(([x, y]) => metal(pen, ell(x, y, 7), METAL.gold, { line: 0.8 }) + candleTop(pen, x, y, 4)).join(''));
    return { body: parts.join(''), over: candles.map(([x, y]) => glow(pen, x, y, 22, '#ffcf6b', 0.5) + flame(x, y - 1, 2.2)).join('') };
}

function shrine(pen) {
    const parts = [wood(pen, rr(0, 0, 90, 64, 3), [0, 0, 90, 64], WOOD.walnut, { dir: 'x', planks: 2 })];
    parts.push(cloth(pen, rr(20, 0, 50, 64, 1), [20, 0, 50, 64], CLOTH.red, { folds: 1 }) + stroke('M23 0V64M67 0V64', GOLD, 0.9));
    parts.push(shadowed(pen, ell(45, 18, 11), stoneBlock(pen, ell(45, 18, 11, 9), [34, 9, 22, 18], STONE.grey) + ball(pen, 45, 15, 5, STONE.grey, 0.8)));
    parts.push(shadowed(pen, ell(45, 46, 8), metal(pen, ell(45, 46, 8), METAL.brass, { line: 0.8 }) + `<circle cx="45" cy="46" r="5" fill="#6a5a4a"/>` + dot(45, 46, 1.2, '#ff8a2a')));
    [[8, 52, '#e85a5a'], [12, 44, '#f2d24a'], [80, 50, '#ffffff'], [76, 42, '#e85a8a']].forEach(([x, y, c]) => parts.push(ring(x, y, 5, 2.2).map(([px, py]) => dot(px, py, 1.6, c)).join('') + dot(x, y, 1, '#c9902a')));
    parts.push(roundLoaf(pen, 74, 16, 6));
    const candles = [[10, 14], [30, 54], [60, 54]];
    parts.push(candles.map(([x, y]) => candleTop(pen, x, y, 3.2)).join(''));
    const smoke = blurred(pen, stroke('M45 44 Q40 34 46 28 Q52 20 46 10', '#ffffff', 2.4, 0.35), 1.2);
    return { body: parts.join(''), over: smoke + candles.map(([x, y]) => glow(pen, x, y, 18, '#ffcf6b', 0.45) + flame(x, y - 1, 1.7)).join('') };
}

function pew(pen) {
    return wood(pen, rr(0, 14, 240, 36, 4), [0, 14, 240, 36], WOOD.walnut, { dir: 'x', planks: 2 })
        + wood(pen, rr(0, 2, 240, 12, 4), [0, 2, 240, 12], WOOD.walnut, { dir: 'x', bevelSize: 1 })
        + [0, 228].map((x) => wood(pen, rr(x, 0, 12, 52, 4), [x, 0, 12, 52], WOOD.ebony, { dir: 'y', line: LINE }) + stroke(`M${x + 6} 8 Q${x + 10} 14 ${x + 6} 20 Q${x + 2} 26 ${x + 6} 32`, GOLD_DARK, 1, 0.8)).join('')
        + bookFlat(pen, 60, 30, 16, 12, -8, '#2a2a2a') + bookFlat(pen, 170, 31, 16, 12, 6, '#5a1e1e');
}

function bathtub(pen, copper) {
    if (!copper) {
        const outer = ell(75, 45, 75, 45);
        const inner = ell(75, 45, 66, 36);
        const staves = ring(75, 45, 34, 1, 1).map(([ux, uy]) => `M${f(75 + (ux - 75) * 66)} ${f(45 + (uy - 45) * 36)}L${f(75 + (ux - 75) * 75)} ${f(45 + (uy - 45) * 45)}`).join('');
        return `<path d="${outer}" fill="${radial(pen, [[0, WOOD.oak.light], [0.85, WOOD.oak.mid], [1, WOOD.oak.dark]])}"/>`
            + stroke(staves, WOOD.oak.grain, 0.8, 0.6)
            + `<ellipse cx="75" cy="45" rx="72" ry="42" fill="none" stroke="${METAL.iron.dark}" stroke-width="2.6"/>`
            + `<path d="${inner}" fill="${radial(pen, [[0, WATER.light], [0.7, WATER.mid], [1, WATER.dark]])}" stroke="${INK}" stroke-width="${THIN}"/>`
            + clip(pen, inner, Array.from({ length: 14 }, () => `<circle cx="${f(pen.between(16, 44))}" cy="${f(pen.between(24, 66))}" r="${f(pen.between(1.2, 3))}" fill="none" stroke="#ffffff" stroke-width="0.8" opacity="0.8"/>`).join('')
                + `<ellipse cx="62" cy="34" rx="22" ry="7" fill="#ffffff" opacity="0.18"/>`)
            + outline(outer, LINE);
    }
    const outer = rr(0, 0, 170, 90, 45);
    const inner = rr(9, 9, 152, 72, 36);
    return metal(pen, outer, METAL.copper, { line: LINE, vector: [0, 0, 0.4, 1] })
        + `<path d="${rr(4, 4, 162, 82, 41)}" fill="none" stroke="${METAL.copper.light}" stroke-width="1.4" opacity="0.7"/>`
        + `<path d="${inner}" fill="${radial(pen, [[0, WATER.light], [0.7, WATER.mid], [1, WATER.dark]])}" stroke="${INK}" stroke-width="${THIN}"/>`
        + clip(pen, inner, Array.from({ length: 18 }, () => `<ellipse cx="${f(pen.between(20, 150))}" cy="${f(pen.between(16, 74))}" rx="2.4" ry="1.4" fill="#c92a3a" transform="rotate(${f(pen.between(0, 180))})"/>`).join('')
            + `<ellipse cx="70" cy="34" rx="30" ry="8" fill="#ffffff" opacity="0.2"/>`)
        + metal(pen, ell(150, 45, 4), METAL.brass, { line: 0.7 });
}

function massageBench(pen) {
    const parts = [wood(pen, rr(0, 0, 200, 70, 6), [0, 0, 200, 70], WOOD.oak, { dir: 'x' })];
    parts.push(cloth(pen, rr(4, 4, 160, 62, 8), [4, 4, 160, 62], CLOTH.leather, { dir: 'x', folds: 2 }));
    parts.push([30, 60, 90, 120, 150].map((x) => dot(x, 20, 1.2, CLOTH.leather.dark) + dot(x, 50, 1.2, CLOTH.leather.dark)).join(''));
    parts.push(cloth(pen, `M168 8 H192 Q198 8 198 20 V50 Q198 62 192 62 H168 Z M176 26 H190 V44 H176 Z`, [166, 8, 32, 54], CLOTH.leather, { folds: 0 }));
    parts.push(castShadow(pen, rr(10, 14, 40, 42, 3), { blur: 1.2 }) + cloth(pen, rr(10, 14, 40, 42, 3), [10, 14, 40, 42], CLOTH.white, { dir: 'x', folds: 3 }) + stroke('M10 22H50M10 48H50', CLOTH.blue.mid, 1.4, 0.8));
    return parts.join('');
}

function barberChair(pen) {
    return wood(pen, rr(22, 72, 36, 22, 4), [22, 72, 36, 22], WOOD.walnut, { dir: 'x', line: THIN })
        + armchair(pen, CLOTH.leather, WOOD.walnut, true)
        + cloth(pen, rr(28, -10, 24, 12, 6), [28, -10, 24, 12], CLOTH.leather, { dir: 'x', folds: 0 });
}

function scaleCounter(pen) {
    const parts = [wood(pen, rr(0, 0, 160, 60, 3), [0, 0, 160, 60], WOOD.oak, { dir: 'x', planks: 3 })];
    parts.push(stroke('M30 28 H110', INK, 3) + stroke('M30 28 H110', METAL.brass.mid, 1.8));
    parts.push(ball(pen, 70, 28, 5, METAL.brass));
    [[30, 28], [110, 28]].forEach(([x, y]) => parts.push(castShadow(pen, ell(x, y, 15), { blur: 1.4 }) + metal(pen, ell(x, y, 15), METAL.brass, { line: THIN }) + `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${METAL.brass.dark}" stroke-width="0.8"/>`));
    parts.push(`<path d="${blob(pen, 30, 28, 9, 7, 9, 0.1)}" fill="#c9742a" stroke="#8a4a1a" stroke-width="0.6"/>` + dabs(pen, [22, 22, 16, 12], '#f2b25a', 10, { length: 1, opacity: 0.8 }));
    [[106, 27, 5], [114, 30, 3.6], [110, 22, 2.6]].forEach(([x, y, r]) => parts.push(ball(pen, x, y, r, METAL.iron, 0.6)));
    parts.push(shadowed(pen, rr(128, 10, 26, 34, 2), bookOpen(pen, 141, 27, 24, 32)));
    parts.push(coinPile(pen, 140, 50, 8));
    return parts.join('');
}

function coinPile(pen, cx, cy, r) {
    let out = '';
    for (let i = 0; i < Math.round(r * 2.2); ++i) {
        const [x, y] = polar(cx, cy, r * Math.sqrt(pen.random()), pen.random() * TAU);
        out += coin(pen, x, y, pen.between(2.2, 3), pen.random() < 0.2 ? METAL.pewter : pen.random() < 0.2 ? METAL.copper : METAL.gold);
    }
    return out;
}

function displayCase(pen, kind) {
    const parts = [wood(pen, rr(0, 0, 120, 60, 3), [0, 0, 120, 60], WOOD.walnut, { dir: 'x' })];
    const inner = rr(7, 7, 106, 46, 2);
    parts.push(`<path d="${inner}" fill="${kind === 'jewels' ? CLOTH.blue.dark : CLOTH.red.dark}"/>`);
    let items = '';
    if (kind === 'jewels') {
        [[22, 20], [44, 18], [66, 22]].forEach(([x, y], i) => { items += `<circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="${GOLD}" stroke-width="1.4"/>` + gem(pen, x, y - 4.5, 2.2, [GLASS.red, GLASS.green, GLASS.blue][i]); });
        items += stroke('M16 36 Q36 52 56 36', GOLD, 1.2, 1, ' stroke-dasharray="1.2 0.8"') + gem(pen, 36, 45, 3.4, GLASS.purple);
        items += stroke('M66 34 Q84 50 102 34', '#e8e8f0', 1.2, 1, ' stroke-dasharray="1.2 0.8"') + gem(pen, 84, 43, 3, GLASS.teal);
        [[92, 18, GLASS.red], [102, 22, GLASS.amber], [96, 26, GLASS.blue], [86, 24, GLASS.green]].forEach(([x, y, c]) => { items += gem(pen, x, y, 2.6, c); });
    } else {
        [[20, 24, GLASS.purple], [36, 20, GLASS.red], [52, 26, GLASS.blue], [28, 40, GLASS.green]].forEach(([x, y, c]) => { items += flask(pen, x, y, 5, c); });
        items += metal(pen, 'M66 40 L96 34 L98 37 L68 43 Z', METAL.steel, { line: 0.6 }) + shape(rr(96, 32, 10, 6, 2), WOOD.ebony.mid, 0.6);
        items += [[74, 20], [86, 22], [98, 18]].map(([x, y]) => stoneBlock(pen, blob(pen, x, y, 4.5, 3.6, 7, 0.15), [x - 5, y - 4, 10, 8], STONE.dark, { line: 0.6, crack: false }) + stroke(`M${x - 2} ${y}l2 -2l2 2`, '#7fe0ff', 0.8)).join('');
    }
    parts.push(clip(pen, inner, items));
    parts.push(fill(inner, '#cfe8f2', 0.16) + clip(pen, inner, stroke('M10 50 L40 8 M22 52 L48 14 M70 52 L100 10', '#ffffff', 2.2, 0.35)));
    parts.push(outline(inner, THIN));
    return parts.join('');
}

function cage(pen) {
    const parts = [wood(pen, rr(0, 0, 80, 80, 3), [0, 0, 80, 80], WOOD.walnut, { dir: 'x' })];
    parts.push(clip(pen, rr(5, 5, 70, 70), strawBed(pen, [5, 5, 70, 70], 60)));
    parts.push(shadowed(pen, ell(58, 60, 8), jar(pen, 58, 60, 8, STONE.grey)));
    const bars = [];
    for (let k = 12; k < 76; k += 8) bars.push(`M${k} 4V76M4 ${k}H76`);
    parts.push(castShadow(pen, `M0 0`, { opacity: 0 }));
    parts.push(stroke(bars.join(''), '#000', 2.2, 0.25, ' transform="translate(1.5 2)"'));
    parts.push(stroke(bars.join(''), INK, 2.6) + stroke(bars.join(''), METAL.iron.mid, 1.4));
    parts.push(outline(rr(3, 3, 74, 74, 2), 3.4, INK) + outline(rr(3, 3, 74, 74, 2), 2, METAL.iron.mid));
    parts.push(`<circle cx="40" cy="40" r="5" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="40" cy="40" r="5" fill="none" stroke="${METAL.iron.light}" stroke-width="1.4"/>`);
    return parts.join('');
}

function gamblingTable(pen, kind) {
    if (kind === 'dice') {
        const parts = [wood(pen, ell(75, 50, 75, 50), [0, 0, 150, 100], WOOD.walnut, { dir: 'x', planks: 4 })];
        const felt = ell(75, 50, 63, 39);
        parts.push(cloth(pen, felt, [12, 11, 126, 78], CLOTH.green, { folds: 0, sheen: 0.06 }));
        parts.push(clip(pen, felt, stroke('M75 11V89M12 50H138', GOLD, 0.9, 0.7) + `<ellipse cx="75" cy="50" rx="22" ry="14" fill="none" stroke="${GOLD}" stroke-width="0.9" opacity="0.8"/>`));
        parts.push(die(pen, 70, 46, 6, 15, 5) + die(pen, 82, 52, 6, -20, 3));
        [[40, 30], [108, 66], [104, 30]].forEach(([x, y]) => parts.push(coinPile(pen, x, y, 6)));
        parts.push(cardFan(pen, 42, 66, 0));
        return parts.join('');
    }
    const parts = [wood(pen, rr(0, 0, 100, 100, 6), [0, 0, 100, 100], WOOD.mahogany, { dir: 'x', planks: 3 })];
    parts.push(cloth(pen, rr(10, 10, 80, 80, 4), [10, 10, 80, 80], CLOTH.green, { folds: 0, sheen: 0.06 }));
    parts.push(cardFan(pen, 50, 50, 0) + cardFan(pen, 50, 18, 180) + coinPile(pen, 24, 78, 6) + coinPile(pen, 78, 24, 5));
    parts.push(candleTop(pen, 82, 80, 3.4));
    return { body: parts.join(''), over: glow(pen, 82, 80, 20, '#ffcf6b', 0.45) + flame(82, 79, 1.8) };
}

function die(pen, cx, cy, s, angle, pips) {
    const spots = { 3: [[-1, -1], [0, 0], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]] }[pips] ?? [[0, 0]];
    return group(`<rect x="${f(cx - s / 2)}" y="${f(cy - s / 2)}" width="${s}" height="${s}" rx="1.2" fill="#f8f2e2" stroke="${INK}" stroke-width="0.6"/>`
        + spots.map(([dx, dy]) => dot(cx + dx * s * 0.27, cy + dy * s * 0.27, s * 0.09, '#1a1a1a')).join(''), `rotate(${angle} ${f(cx)} ${f(cy)})`);
}

function cardFan(pen, cx, cy, angle) {
    return group([-24, -8, 8, 24].map((a, i) => group(`<rect x="${f(cx - 4.5)}" y="${f(cy - 14)}" width="9" height="13" rx="1" fill="#fbf7ee" stroke="${INK}" stroke-width="0.5"/>`
        + `<path d="M${f(cx)} ${f(cy - 10)}l1.6 2l-1.6 2l-1.6 -2z" fill="${i % 2 ? '#b8282a' : '#1a1a1a'}"/>`, `rotate(${a} ${f(cx)} ${f(cy)})`)).join(''), `rotate(${angle} ${f(cx)} ${f(cy)})`);
}

function stage(pen) {
    const parts = [wood(pen, rr(0, 0, 300, 172, 3), [0, 0, 300, 172], WOOD.oak, { dir: 'x', planks: 8 })];
    parts.push(wood(pen, rr(0, 164, 300, 10, 2), [0, 164, 300, 10], WOOD.walnut, { dir: 'x', line: THIN }));
    parts.push(wood(pen, rr(120, 174, 60, 10, 2), [120, 174, 60, 10], WOOD.oak, { dir: 'x', line: THIN, knots: 0 }));
    parts.push(wood(pen, rr(126, 184, 48, 10, 2), [126, 184, 48, 10], WOOD.oak, { dir: 'x', line: THIN, knots: 0 }));
    const lights = [30, 70, 110, 190, 230, 270];
    parts.push(lights.map((x) => metal(pen, `M${x - 7} 168 A7 7 0 0 1 ${x + 7} 168 Z`, METAL.pewter, { line: 0.7 }) + candleTop(pen, x, 166, 2.6)).join(''));
    return { body: parts.join(''), over: lights.map((x) => glow(pen, x, 160, 26, '#ffcf6b', 0.45) + flame(x, 165, 1.6)).join('') };
}

function curtain(pen) {
    const parts = [stroke('M0 6H300', INK, 5) + stroke('M0 6H300', METAL.brass.mid, 3)];
    const bottom = Array.from({ length: 21 }, (_, i) => [300 - i * 15, i % 2 ? 44 : 40]);
    const d = smooth([[0, 8], [300, 8], ...bottom], true);
    const id = pen.id('l');
    pen.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="15" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="repeat"><stop offset="0" stop-color="${CLOTH.red.dark}"/><stop offset="0.45" stop-color="${CLOTH.red.light}"/><stop offset="1" stop-color="${CLOTH.red.dark}"/></linearGradient>`);
    parts.push(`<path d="${d}" fill="url(#${id})" stroke="${INK}" stroke-width="${THIN}"/>`);
    parts.push(stroke(`M0 36 ${bottom.slice().reverse().map(([x, y]) => `L${x} ${y - 4}`).join('')}`, GOLD, 1.6));
    parts.push([0, 300].map((x) => ball(pen, x === 0 ? 4 : 296, 6, 4, METAL.brass)).join(''));
    parts.push(bottom.filter((_, i) => i % 2 === 1).map(([x, y]) => dot(x, y + 1.5, 1.8, GOLD)).join(''));
    return parts.join('');
}

function desk(pen) {
    const parts = [wood(pen, rr(0, 0, 140, 70, 3), [0, 0, 140, 70], WOOD.walnut, { dir: 'x', planks: 2 })];
    parts.push(cloth(pen, rr(30, 18, 70, 46, 3), [30, 18, 70, 46], CLOTH.green, { folds: 0, sheen: 0.05 }));
    [[52, 38, -6], [74, 42, 8], [62, 34, 2]].forEach(([x, y, a]) => parts.push(group(shadowed(pen, rr(x - 13, y - 17, 26, 34), `<rect x="${x - 13}" y="${y - 17}" width="26" height="34" fill="${PAPER.light}" stroke="${INK}" stroke-width="0.6"/>` + writing(pen, x - 10, y - 13, 20, 26, 2.4)), `rotate(${a} ${x} ${y})`)));
    parts.push(shadowed(pen, ell(110, 22, 6), ball(pen, 110, 22, 6, { light: '#5a5a6a', mid: '#22222a', dark: '#0a0a0e' }, 0.8) + dot(110, 22, 2.6, '#000')));
    parts.push(stroke('M110 22 L126 6', '#e8e2d2', 2.6) + stroke('M114 18 Q122 8 128 4 Q122 12 116 20', '#f8f4ec', 1.8) + stroke('M112 20 L128 4', '#9a9080', 0.5));
    parts.push(stroke('M104 56 L124 50', INK, 3.6) + stroke('M104 56 L124 50', '#b8242a', 2.4));
    parts.push(bookFlat(pen, 16, 20, 20, 15, -6, '#2e4a6b') + bookFlat(pen, 16, 19, 18, 13, 6, '#7a2a24'));
    parts.push(candleTop(pen, 14, 54, 3.6));
    return { body: parts.join(''), over: glow(pen, 14, 54, 24, '#ffcf6b', 0.5) + flame(14, 53, 2) };
}

function mapTable(pen) {
    const parts = [wood(pen, rr(0, 0, 180, 120, 4), [0, 0, 180, 120], WOOD.oak, { dir: 'x', planks: 4 })];
    const map = smooth([[14, 12], [90, 10], [166, 14], [168, 60], [164, 108], [90, 110], [16, 106], [12, 60]]);
    parts.push(castShadow(pen, map, { blur: 1.6, opacity: 0.35 }) + `<path d="${map}" fill="${radial(pen, [[0, PAPER.light], [0.7, PAPER.mid], [1, PAPER.dark]])}" stroke="${INK}" stroke-width="0.8"/>`);
    const land = smooth([[30, 30], [70, 22], [100, 40], [96, 70], [120, 84], [80, 96], [40, 84], [34, 56]]);
    parts.push(clip(pen, map, `<rect x="0" y="0" width="180" height="120" fill="#8fb4c4" opacity="0.4"/>`
        + `<path d="${land}" fill="#d8c896" stroke="#6a5a3a" stroke-width="0.8"/>`
        + `<path d="${blob(pen, 138, 40, 16, 12, 9, 0.2)}" fill="#d8c896" stroke="#6a5a3a" stroke-width="0.8"/>`
        + stroke('M50 40 L54 34 L58 40 M60 44 L64 38 L68 44 M44 50 L48 44 L52 50', '#6a5a3a', 0.8)
        + stroke('M70 60 Q80 70 76 90', '#4a7aa0', 0.9)
        + stroke('M44 70 Q90 60 136 44', '#a3242a', 1, 1, ' stroke-dasharray="3 2"')
        + `<circle cx="140" cy="88" r="9" fill="none" stroke="#6a5a3a" stroke-width="0.6"/>` + stroke('M140 76V100M128 88H152', '#6a5a3a', 0.6) + `<path d="M140 79l2 9l-2 9l-2 -9z" fill="#a3242a"/>`));
    [[18, 16], [162, 16], [18, 104], [162, 104]].forEach(([x, y], i) => parts.push(i % 2 ? stoneBlock(pen, blob(pen, x, y, 5, 4, 7, 0.15), [x - 5, y - 4, 10, 8], STONE.grey, { crack: false }) : ball(pen, x, y, 4.5, METAL.brass)));
    parts.push(stroke('M100 92 L112 70 M100 92 L120 76', INK, 1.8) + stroke('M100 92 L112 70 M100 92 L120 76', METAL.steel.mid, 1) + dot(100, 92, 1.8, METAL.brass.mid));
    return parts.join('');
}

function trough(pen, content) {
    const parts = [wood(pen, rr(0, 0, 150, 50, 6), [0, 0, 150, 50], WOOD.grey, { dir: 'x', planks: 0 })];
    const inner = rr(7, 7, 136, 36, 4);
    parts.push(clip(pen, inner, content === 'hay' ? strawBed(pen, [7, 7, 136, 36], 90) : `<path d="${inner}" fill="${radial(pen, [[0, WATER.light], [0.7, WATER.mid], [1, WATER.dark]])}"/>`)
        + clip(pen, inner, `<path d="${inner}" transform="translate(2 2)" fill="none" stroke="#000" stroke-width="4" opacity="0.35"/>`) + outline(inner, THIN));
    return parts.join('');
}

function haybale(pen) {
    const d = rr(0, 0, 100, 56, 8);
    const lines = (color, n, opacity) => stroke(Array.from({ length: n }, () => {
        const x = pen.between(0, 96);
        const y = pen.between(2, 54);
        return `M${f(x)} ${f(y)}l${f(pen.between(4, 10))} ${f(pen.jitter(1.2))}`;
    }).join(''), color, 0.9, opacity);
    return `<path d="${d}" fill="${radial(pen, [[0, STRAW.light], [0.7, STRAW.mid], [1, STRAW.dark]])}"/>`
        + clip(pen, d, lines(STRAW.dark, 160, 0.8) + lines(STRAW.light, 160, 0.9))
        + stroke('M28 -1V57M72 -1V57', '#7a5a2a', 2) + outline(d, THIN)
        + lines(STRAW.mid, 12, 0.9);
}

function potteryWheel(pen) {
    const parts = [wood(pen, rr(6, 4, 80, 80, 8), [6, 4, 80, 80], WOOD.grey, { dir: 'x', planks: 3 })];
    parts.push(wood(pen, ell(46, 44, 30), [16, 14, 60, 60], WOOD.oak, { dir: 'y', planks: 0, knots: 0 }));
    parts.push([22, 14, 6].map((r) => `<circle cx="46" cy="44" r="${r}" fill="none" stroke="${WOOD.oak.grain}" stroke-width="0.6" opacity="0.5"/>`).join(''));
    parts.push(ball(pen, 46, 44, 15, { light: '#d9a07a', mid: '#a86a48', dark: '#6a3a24' }, THIN) + `<circle cx="46" cy="44" r="9" fill="#7a4a30" stroke="${INK}" stroke-width="0.6"/><circle cx="46" cy="44" r="6.5" fill="#4a2a1a"/>`);
    parts.push(stroke('M38 36 A12 12 0 0 1 52 34', '#f4d0b4', 1.2, 0.8));
    parts.push(wood(pen, rr(16, 88, 60, 12, 3), [16, 88, 60, 12], WOOD.oak, { dir: 'x', line: THIN, knots: 0 }));
    parts.push(shadowed(pen, ell(80, 10, 7), jar(pen, 80, 10, 7, { light: '#a8c8d8', mid: '#6a90a8', dark: '#3a5a70' })));
    return parts.join('');
}

function mannequin(pen) {
    const parts = [ring(30, 30, 3, 26, 26, -Math.PI / 2).map(([x, y]) => stroke(`M30 30L${f(x)} ${f(y)}`, INK, 3.4) + stroke(`M30 30L${f(x)} ${f(y)}`, WOOD.walnut.mid, 2)).join('')];
    const torso = smooth([[8, 30], [12, 20], [30, 16], [48, 20], [52, 30], [48, 40], [30, 44], [12, 40]]);
    parts.push(cloth(pen, torso, [8, 16, 44, 28], CLOTH.linen, { dir: 'x', folds: 2 }));
    parts.push(cloth(pen, smooth([[30, 16], [48, 20], [54, 32], [50, 48], [40, 50], [36, 36]]), [30, 16, 24, 34], CLOTH.purple, { folds: 2 }));
    parts.push(ball(pen, 30, 30, 5, WOOD.walnut));
    parts.push(stroke('M12 22 Q20 40 14 50', INK, 3.2) + stroke('M12 22 Q20 40 14 50', '#e8c95a', 2.2));
    parts.push([[18, 26], [22, 34], [42, 24]].map(([x, y]) => dot(x, y, 1, METAL.steel.dark)).join(''));
    return parts.join('');
}

function butcherBlock(pen) {
    const d = rr(0, 0, 70, 70, 6);
    const parts = [`<path d="${d}" fill="${radial(pen, [[0, '#e3bf8a'], [0.7, '#c49a62'], [1, '#8a6238']], { cx: 0.45, cy: 0.45 })}"/>`];
    const rings = [6, 12, 18, 24, 30, 36, 42].map((r) => `<circle cx="32" cy="36" r="${r}" fill="none" stroke="#7a5228" stroke-width="0.6" opacity="0.5"/>`).join('');
    parts.push(clip(pen, d, rings + stroke('M32 36 L60 14 M32 36 L8 60', '#5a3a1a', 0.8, 0.6)
        + stroke(Array.from({ length: 16 }, () => `M${f(pen.between(8, 60))} ${f(pen.between(8, 60))}l${f(pen.between(-5, 5))} 4`).join(''), '#5a3a1a', 0.5, 0.5)
        + `<path d="${blob(pen, 22, 22, 12, 9, 8, 0.2)}" fill="#7a1a14" opacity="0.18"/>`));
    parts.push(outline(d, LINE));
    const meat = blob(pen, 26, 44, 14, 10, 9, 0.1);
    parts.push(shadowed(pen, meat, `<path d="${meat}" fill="${radial(pen, [[0, '#d86a5a'], [0.7, FOOD.meat], [1, '#6a1e14']])}" stroke="${INK}" stroke-width="0.8"/>` + stroke('M16 42 Q26 36 36 44 M18 50 Q28 46 34 52', FOOD.fat, 1.4, 0.9)));
    const blade = 'M44 14 L62 10 L66 30 L48 34 Z';
    parts.push(shadowed(pen, blade, metal(pen, blade, METAL.steel, { line: 0.8 }) + shape(rr(52, 34, 6, 16, 2), WOOD.ebony.mid, 0.7)));
    return parts.join('');
}

function meatRack(pen) {
    const parts = [wood(pen, rr(0, 0, 150, 8, 2), [0, 0, 150, 8], WOOD.walnut, { dir: 'x', line: THIN })];
    const ham = (x) => {
        const d = `M${x} 8 Q${x + 12} 14 ${x + 12} 30 Q${x + 12} 46 ${x} 48 Q${x - 12} 46 ${x - 12} 30 Q${x - 12} 14 ${x} 8 Z`;
        return shadowed(pen, d, `<path d="${d}" fill="${radial(pen, [[0, '#d88a5a'], [0.7, '#a2482a'], [1, '#5a2010']], { cx: 0.4, cy: 0.55 })}" stroke="${INK}" stroke-width="0.8"/>`
            + `<ellipse cx="${x}" cy="10" rx="3" ry="2.4" fill="${FOOD.fat}" stroke="${INK}" stroke-width="0.5"/>` + stroke(`M${x - 4} 8L${x} 4L${x + 4} 8`, METAL.iron.dark, 1));
    };
    parts.push(ham(20) + ham(108));
    const links = Array.from({ length: 6 }, (_, i) => ell(52 + (i % 3) * 9 + (i > 2 ? 18 : 0), 16 + Math.floor(i / 3) * 0 + (i % 3) * 8, 3.4, 4.5));
    parts.push(links.map((d) => shadowed(pen, d, `<path d="${d}" fill="#8a3a22" stroke="${INK}" stroke-width="0.6"/>`)).join(''));
    const bird = blob(pen, 138, 26, 8, 14, 9, 0.08);
    parts.push(shadowed(pen, bird, `<path d="${bird}" fill="${radial(pen, [[0, '#f8e8d0'], [1, '#c9a882']])}" stroke="${INK}" stroke-width="0.7"/>`) + stroke('M138 8V12', METAL.iron.dark, 1));
    return parts.join('');
}

function brewVat(pen) {
    const c = 85;
    const r = 80;
    const staves = ring(c, c, 40, 1, 1).map(([ux, uy]) => `M${f(c + (ux - c) * (r - 9))} ${f(c + (uy - c) * (r - 9))}L${f(c + (ux - c) * r)} ${f(c + (uy - c) * r)}`).join('');
    const parts = [`<circle cx="${c}" cy="${c}" r="${r}" fill="${radial(pen, [[0, WOOD.oak.light], [0.85, WOOD.oak.mid], [1, WOOD.oak.dark]])}"/>`, stroke(staves, WOOD.oak.grain, 0.8, 0.6)];
    parts.push(`<circle cx="${c}" cy="${c}" r="${r - 2.5}" fill="none" stroke="${METAL.iron.dark}" stroke-width="3.4"/>` + `<circle cx="${c}" cy="${c}" r="${r - 6}" fill="none" stroke="${METAL.iron.dark}" stroke-width="2"/>`);
    const inner = ell(c, c, r - 9);
    let mash = `<path d="${inner}" fill="${radial(pen, [[0, '#d9a04a'], [0.7, '#a8691f'], [1, '#5a3410']])}"/>`;
    for (let i = 0; i < 26; ++i) {
        const [x, y] = polar(c, c, (r - 20) * Math.sqrt(pen.random()), pen.random() * TAU);
        mash += `<path d="${blob(pen, x, y, pen.between(5, 11), pen.between(4, 8), 8, 0.2)}" fill="#f4e6c2" opacity="0.85" stroke="#d9c08a" stroke-width="0.5"/>`;
    }
    parts.push(clip(pen, inner, mash + `<path d="${inner}" transform="translate(3 3)" fill="none" stroke="#000" stroke-width="6" opacity="0.3"/>`));
    parts.push(outline(inner, THIN));
    parts.push(stroke('M40 130 L150 40', INK, 6) + stroke('M40 130 L150 40', WOOD.pine.mid, 4.4) + `<path d="${rr(28, 122, 24, 14, 4)}" transform="rotate(-39 40 130)" fill="${WOOD.pine.mid}" stroke="${INK}" stroke-width="${THIN}"/>`);
    parts.push(`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${INK}" stroke-width="${LINE}"/>`);
    return parts.join('');
}

function tanningRack(pen) {
    const parts = [];
    [[0, 0, 130, 8, 'x'], [0, 102, 130, 8, 'x'], [0, 0, 8, 110, 'y'], [122, 0, 8, 110, 'y']].forEach(([x, y, w, h, dir]) => parts.push(wood(pen, rr(x, y, w, h, 2), [x, y, w, h], WOOD.grey, { dir, line: THIN, knots: 0 })));
    const hide = smooth([[30, 16], [64, 22], [100, 14], [110, 40], [104, 70], [112, 94], [66, 88], [22, 96], [26, 66], [16, 40]]);
    const laces = [[30, 16, 30, 4], [64, 22, 64, 4], [100, 14, 100, 4], [110, 40, 126, 40], [104, 70, 126, 70], [112, 94, 112, 106], [66, 88, 66, 106], [22, 96, 22, 106], [26, 66, 4, 66], [16, 40, 4, 40]];
    parts.push(stroke(laces.map(([a, b, c2, d]) => `M${a} ${b}L${c2} ${d}`).join(''), '#3a2a1a', 1));
    parts.push(cloth(pen, hide, [16, 14, 96, 82], { light: '#e3c49a', mid: '#c49a6a', dark: '#8a6238' }, { folds: 3 }));
    return parts.join('');
}

function trainingDummy(pen) {
    const parts = [post(pen, 35, 38, 9, WOOD.walnut)];
    parts.push(cloth(pen, rr(4, 30, 62, 14, 6), [4, 30, 62, 14], CLOTH.burlap, { dir: 'x', folds: 0, extra: strawBed(pen, [4, 30, 62, 14], 20, STRAW) }));
    parts.push(stroke('M16 30V44M54 30V44', '#5a3a1a', 1.6));
    parts.push(cloth(pen, ell(35, 22, 14, 13), [21, 9, 28, 26], CLOTH.burlap, { folds: 1, extra: weave(pen, [21, 9, 28, 26], CLOTH.burlap.dark) }));
    parts.push(stroke('M29 18l4 4m0 -4l-4 4M37 18l4 4m0 -4l-4 4M30 28 Q35 30 40 28', '#5a2a1a', 1));
    parts.push(shield(pen, 35, 56, 11, CLOTH.blue));
    return parts.join('');
}

function schoolDesk(pen) {
    const parts = [wood(pen, rr(0, 0, 130, 36, 3), [0, 0, 130, 36], WOOD.oak, { dir: 'x', planks: 2 })];
    parts.push(wood(pen, rr(0, 44, 130, 16, 3), [0, 44, 130, 16], WOOD.oak, { dir: 'x' }));
    [[22, 8], [86, 8]].forEach(([x, y]) => parts.push(ball(pen, x, y, 3.6, { light: '#5a5a6a', mid: '#22222a', dark: '#0a0a0e' }, 0.6)));
    parts.push(shadowed(pen, rr(30, 12, 34, 22, 2), wood(pen, rr(30, 12, 34, 22, 2), [30, 12, 34, 22], WOOD.pine, { line: 0.8, knots: 0 }) + `<rect x="33" y="15" width="28" height="16" fill="#3a4040"/>` + stroke('M36 19h10M36 23h16M36 27h8', '#e8e8e0', 0.7, 0.9)));
    parts.push(bookFlat(pen, 98, 22, 22, 16, 4, '#3f5a2e'));
    return parts.join('');
}

// Small props (lift small; they stand on tables)

function plateSet(pen) {
    return plateTop(pen, 26, 20, 14)
        + metal(pen, 'M6 6 H8 V16 Q8 20 7 20 V34 H5.5 V20 Q4.5 20 4.5 16 V6 Z', METAL.pewter, { line: 0.5 })
        + stroke('M5 6V12M6.3 6V12M7.6 6V12', METAL.pewter.dark, 0.4)
        + metal(pen, 'M45 6 Q48 10 47.5 20 H45.5 Z', METAL.steel, { line: 0.5 }) + shape(rr(45, 20, 3, 14, 1.2), WOOD.walnut.mid, 0.5);
}

function plateFood(pen) {
    return plateTop(pen, 18, 18, 16)
        + group(`<path d="${rr(6, 10, 13, 10, 3)}" fill="#f2d79a" stroke="${INK}" stroke-width="0.6"/>` + `<path d="${rr(7.4, 11.4, 10.2, 7.2, 2)}" fill="#f8ecc8"/>`, 'rotate(-12 12 15)')
        + stroke('M16 24 Q22 18 28 22', INK, 5.4) + stroke('M16 24 Q22 18 28 22', '#8a3a22', 4.2) + stroke('M17 23 Q22 19 27 21.5', '#c26a48', 1, 0.8)
        + [[24, 10], [27, 13], [22, 12]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.6" fill="${FOOD.leaf}" stroke="#1f3317" stroke-width="0.4"/>`).join('')
        + apple(pen, 12, 26, 3.2, '#d84a2a');
}

function stewBowl(pen) {
    return ball(pen, 15, 15, 12, WOOD.walnut, 0.8)
        + `<circle cx="15" cy="15" r="9" fill="${radial(pen, [[0, STEW.light], [0.7, STEW.mid], [1, STEW.dark]])}" stroke="${INK}" stroke-width="0.5"/>`
        + [[12, 12, '#e07a2a'], [18, 16, '#5f8a3a'], [14, 19, '#e8d6a0']].map(([x, y, c]) => dot(x, y, 1.6, c)).join('')
        + stroke('M17 13 L30 2', INK, 2.4) + stroke('M17 13 L30 2', WOOD.oak.light, 1.4);
}

function goblet(pen) {
    return ball(pen, 9, 9, 8, METAL.gold, 0.6) + `<circle cx="9" cy="9" r="6" fill="${METAL.gold.dark}"/>` + `<circle cx="9" cy="9" r="5.2" fill="${radial(pen, [[0, '#c23a4a'], [1, '#4a0a14']])}"/>` + dot(7, 7, 1.2, '#ffffff', 0.6);
}

function lyingBottle(pen) {
    const tone = toneOf(GLASS.green, 0.5, 0.5);
    const body = 'M2 6 Q2 1 7 1 H22 Q26 1 28 4 H34 V8 H28 Q26 11 22 11 H7 Q2 11 2 6 Z';
    return `<path d="${body}" fill="${linear(pen, [[0, tone.dark], [0.3, tone.light], [0.6, tone.mid], [1, tone.dark]], [0, 0, 0, 1])}" stroke="${INK}" stroke-width="0.6"/>`
        + `<rect x="8" y="2" width="10" height="8" fill="${PAPER.light}" stroke="${INK}" stroke-width="0.4"/>` + `<rect x="31" y="3.6" width="4" height="4.8" fill="#a3242a"/>`
        + stroke('M4 4 H24', '#ffffff', 0.8, 0.6);
}

function bottleGroup(pen) {
    return [[8, 9, 6, GLASS.green], [20, 8, 5.4, GLASS.brown], [14, 19, 5.6, GLASS.green], [26, 18, 4.6, GLASS.amber]].map(([x, y, r, c]) => shadowed(pen, ell(x, y, r), bottleTop(pen, x, y, r, c))).join('');
}

function jug(pen) {
    return shape(rr(20, 9, 8, 6, 3), CLAY.dark, 0.6) + jar(pen, 13, 12, 10.5) + `<path d="M3 9 L0 12 L3 15" fill="${CLAY.mid}" stroke="${INK}" stroke-width="0.6"/>`;
}

function bookStack(pen) {
    return bookFlat(pen, 18, 16, 30, 22, 0, '#6b4a2a') + bookFlat(pen, 17, 14, 26, 20, 8, '#7a2a24') + bookFlat(pen, 18, 13, 22, 17, -6, '#2e5a5a');
}

function coinPurse(pen) {
    const bag = smooth([[14, 6], [22, 10], [24, 20], [16, 26], [6, 24], [4, 14], [8, 8]]);
    return coin(pen, 24, 24, 3) + coin(pen, 21, 27, 2.8) + coin(pen, 27, 20, 2.6, METAL.pewter)
        + cloth(pen, bag, [4, 6, 20, 20], CLOTH.leather, { folds: 1 }) + `<path d="${ell(14, 8, 5, 3)}" fill="${CLOTH.leather.dark}" stroke="${INK}" stroke-width="0.6"/>`
        + stroke('M9 8 Q14 12 19 8 M19 8 l4 -5', '#d9b77a', 1);
}

/** Wicker basket: oval rim and rows of short weave marks. */
function basket(pen, cx, cy, rx, ry) {
    const d = ell(cx, cy, rx, ry);
    const rows = [];
    for (let y = cy - ry; y < cy + ry; y += 3) for (let x = cx - rx + (Math.round(y) % 2 ? 0 : 2); x < cx + rx; x += 4) rows.push(`M${f(x)} ${f(y)}q1 1.5 2 0`);
    return `<path d="${d}" fill="${radial(pen, [[0, '#d9b06a'], [1, '#8a6228']])}"/>` + clip(pen, d, stroke(rows.join(''), '#6a4a1a', 0.7, 0.7))
        + `<ellipse cx="${cx}" cy="${cy}" rx="${f(rx - 2)}" ry="${f(ry - 2)}" fill="none" stroke="#e8c886" stroke-width="2.4"/>` + outline(d, 0.9);
}

function breadBasket(pen) {
    return basket(pen, 24, 18, 22, 16) + `<path d="M6 10 L20 4 L24 18 Z" fill="#c9382e" opacity="0.85" stroke="${INK}" stroke-width="0.5"/>`
        + loaf(pen, 20, 16, 11, 5.5, -20) + roundLoaf(pen, 32, 22, 6.5) + loaf(pen, 14, 24, 7, 4, 15);
}

function fruitBasket(pen) {
    let out = basket(pen, 20, 20, 18, 18);
    [[14, 14, FOOD.apple], [24, 12, FOOD.appleGreen], [12, 24, FOOD.apple], [22, 26, FOOD.apple]].forEach(([x, y, c]) => { out += apple(pen, x, y, 5, c); });
    out += `<path d="M28 18 Q34 16 32 24 Q30 30 27 24 Z" fill="${FOOD.pear}" stroke="${INK}" stroke-width="0.6"/>`;
    out += ring(30, 30, 6, 2.6).map(([x, y]) => ball(pen, x, y, 2, toneOf(FOOD.grape), 0.4)).join('') + ball(pen, 30, 30, 2, toneOf(FOOD.grape), 0.4);
    return out;
}

function cheese(pen) {
    const wheel = 'M14 15 L26.5 9.5 A13.6 13.6 0 1 0 26.5 20.5 Z';
    const wedge = 'M22 26 L32 21 L32 30 Z';
    return `<path d="${wheel}" fill="${radial(pen, [[0, '#fbe08a'], [0.75, FOOD.cheese], [1, FOOD.rind]])}" stroke="${INK}" stroke-width="0.8"/>`
        + stroke('M14.6 15 L26 10 M14.6 15 L26 20', '#fff3c0', 1.6) + dot(19, 12.6, 1, '#e0b040') + dot(20, 17.6, 0.8, '#e0b040')
        + `<circle cx="14" cy="15" r="10" fill="none" stroke="${FOOD.rind}" stroke-width="0.8" opacity="0.5" stroke-dasharray="40 30"/>`
        + `<path d="${wedge}" fill="#fff0b0" stroke="${INK}" stroke-width="0.6"/>` + stroke('M32 21 V30', FOOD.rind, 1.6) + dot(27, 26, 0.8, '#e0b040');
}

function roast(pen) {
    const parts = [metal(pen, ell(25, 18, 24, 17), METAL.pewter, { line: 0.8 }) + `<ellipse cx="25" cy="18" rx="19" ry="12.5" fill="none" stroke="${METAL.pewter.dark}" stroke-width="0.6"/>`];
    const body = blob(pen, 24, 18, 12, 9, 10, 0.06);
    parts.push(stroke('M32 12 L42 8 M32 24 L42 28', INK, 5) + stroke('M32 12 L42 8 M32 24 L42 28', '#b8682a', 3.6) + dot(42, 8, 1.6, FOOD.fat) + dot(42, 28, 1.6, FOOD.fat));
    parts.push(`<path d="${body}" fill="${radial(pen, [[0, '#f2b86a'], [0.6, '#c8732e'], [1, '#7a3a12']], { cx: 0.4, cy: 0.35 })}" stroke="${INK}" stroke-width="0.8"/>` + stroke('M16 14 Q24 10 30 14', '#ffe0a8', 1, 0.7));
    parts.push([[8, 12], [10, 24], [40, 18]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="1.8" fill="${FOOD.leaf}" stroke="#1f3317" stroke-width="0.4"/>`).join(''));
    return parts.join('');
}

function diceCup(pen) {
    return ball(pen, 10, 10, 9, CLOTH.leather, 0.8) + `<circle cx="10" cy="10" r="6.5" fill="#2a160b"/>` + die(pen, 22, 8, 6, 20, 5) + die(pen, 25, 16, 6, -10, 3);
}

function potionGroup(pen) {
    return [[8, 12, 6, GLASS.red], [20, 8, 5, GLASS.blue], [22, 18, 4.4, GLASS.green]].map(([x, y, r, c]) => shadowed(pen, ell(x, y, r), flask(pen, x, y, r, c))).join('');
}

function cookingPot(pen) {
    return stroke('M26 15 H34', INK, 3.6) + stroke('M26 15 H34', METAL.iron.mid, 2) + metal(pen, ell(15, 15, 13), METAL.iron, { line: THIN })
        + metal(pen, ell(15, 15, 10.5), METAL.iron, { line: 0.6, vector: [1, 0, 0, 1] }) + ball(pen, 15, 15, 2.6, WOOD.ebony, 0.6);
}

function bucket(pen) {
    const parts = [`<circle cx="15" cy="15" r="14" fill="${radial(pen, [[0, WOOD.oak.light], [1, WOOD.oak.dark]])}" stroke="${INK}" stroke-width="${THIN}"/>`];
    parts.push(stroke(ring(15, 15, 14, 1, 1).map(([x, y]) => `M${f(15 + (x - 15) * 11)} ${f(15 + (y - 15) * 11)}L${f(15 + (x - 15) * 14)} ${f(15 + (y - 15) * 14)}`).join(''), WOOD.oak.grain, 0.6, 0.6));
    parts.push(`<circle cx="15" cy="15" r="12.6" fill="none" stroke="${METAL.iron.dark}" stroke-width="1.4"/>`);
    parts.push(`<circle cx="15" cy="15" r="11" fill="${radial(pen, [[0, WATER.light], [1, WATER.dark]])}" stroke="${INK}" stroke-width="0.6"/>`);
    parts.push(stroke('M1 15 Q15 -6 29 15', INK, 2) + stroke('M1 15 Q15 -6 29 15', METAL.iron.light, 0.9));
    return parts.join('');
}

function flowerVase(pen) {
    const parts = [ball(pen, 13, 13, 9, { light: '#b8d4e8', mid: '#4f7ab0', dark: '#23406a' }, 0.8)];
    parts.push(ring(13, 13, 7, 9, 9).map(([x, y]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.4" ry="1.6" fill="${FOOD.leaf}" stroke="#1f3317" stroke-width="0.4" transform="rotate(${f(Math.atan2(y - 13, x - 13) * 180 / Math.PI)} ${f(x)} ${f(y)})"/>`).join(''));
    [[10, 10, '#e85a5a'], [17, 11, '#f2d24a'], [12, 17, '#ffffff'], [18, 17, '#e85a8a'], [14, 13, '#c95ae8']].forEach(([x, y, c]) => parts.push(ring(x, y, 5, 2).map(([px, py]) => dot(px, py, 1.5, c)).join('') + dot(x, y, 0.9, '#c9902a')));
    return parts.join('');
}

// Stairs and doors

function stairs(pen, stone) {
    const w = stone ? 120 : 100;
    const h = stone ? 200 : 180;
    const steps = stone ? 9 : 8;
    const side = stone ? 12 : 6;
    const parts = [];
    const stepH = h / steps;
    for (let i = 0; i < steps; ++i) {
        const y = i * stepH;
        const shade = 0.45 * (1 - i / (steps - 1));
        const d = rr(side, y, w - 2 * side, stepH, 1);
        parts.push(stone ? stoneBlock(pen, d, [side, y, w - 2 * side, stepH], STONE.grey, { crack: i % 3 === 1 }) : wood(pen, d, [side, y, w - 2 * side, stepH], WOOD.oak, { dir: 'x', line: THIN, knots: 0 }));
        parts.push(fill(d, '#000', shade));
        parts.push(stroke(`M${side} ${f(y + stepH - 1.2)}H${w - side}`, '#000', 2.2, 0.35) + stroke(`M${side} ${f(y + 1)}H${w - side}`, '#ffffff', 1, 0.3));
    }
    [0, w - side].forEach((x) => parts.push(stone
        ? Array.from({ length: 5 }, (_, k) => stoneBlock(pen, rr(x + 0.6, k * 40 + 0.6, side - 1.2, 38.8, 2), [x, k * 40, side, 40], STONE.warm)).join('')
        : wood(pen, rr(x, 0, side, h, 2), [x, 0, side, h], WOOD.walnut, { dir: 'y', line: THIN })));
    if (!stone) parts.push([20, 60, 100, 140, 176].map((y) => post(pen, w - side / 2, y, 4.4, WOOD.walnut)).join(''));
    parts.push(outline(rr(0, 0, w, h, 2), LINE));
    return parts.join('');
}

function door(pen, double) {
    const w = double ? 200 : 110;
    const frame = (x) => stoneBlock(pen, rr(x, 0, 14, 24, 2), [x, 0, 14, 24], STONE.grey, { line: LINE });
    const leafW = double ? (w - 28) / 2 : w - 28;
    const leaves = (double ? [14, 14 + leafW] : [14]).map((x, i) => wood(pen, rr(x, 6, leafW, 12, 1), [x, 6, leafW, 12], WOOD.walnut, { dir: 'x', planks: 2, line: THIN })
        + [x + 6, x + leafW - 10].map((hx) => metal(pen, rr(hx, 5, 4, 14, 1), METAL.iron, { line: 0.6 })).join('')
        + `<circle cx="${f(double ? (i === 0 ? x + leafW - 6 : x + 6) : x + leafW - 8)}" cy="12" r="2.4" fill="none" stroke="${INK}" stroke-width="1.6"/>`).join('');
    return frame(0) + frame(w - 14) + leaves;
}

// Definitions

const DEFINITIONS = [];
const numbers = new Map();

/** One stamp: thing (key part), German name, picture size in pixels without the margin, drawing, lift (shadow). */
function add(thing, name, w, h, draw, { lift = 1, pad = null } = {}) {
    const n = (numbers.get(thing) ?? 0) + 1;
    numbers.set(thing, n);
    DEFINITIONS.push({ key: `in-${thing}-${n}`, name, w, h, draw, lift, pad });
}

// Seating
add('chair', 'Stuhl, geschwungene Lehne (Eiche)', 50, 50, (pen) => chair(pen, WOOD.oak, 'curved'));
add('chair', 'Stuhl, geschwungene Lehne (Nussbaum)', 50, 50, (pen) => chair(pen, WOOD.walnut, 'curved'));
add('chair', 'Stuhl, runder Sitz (Kiefer)', 50, 50, (pen) => chair(pen, WOOD.pine, 'round'));
add('chair', 'Stuhl, gerade Lehne (dunkel)', 50, 50, (pen) => chair(pen, WOOD.ebony, 'ladder'));
add('chair', 'Polsterstuhl (rot)', 50, 50, (pen) => chair(pen, WOOD.walnut, 'curved', CLOTH.red));
add('chair', 'Lehnstuhl, geschnitzt (grün)', 50, 50, (pen) => chair(pen, WOOD.mahogany, 'carved', CLOTH.green));
add('stool', 'Hocker, rund', 36, 36, (pen) => stool(pen, WOOD.oak, 'round'), { lift: 0.8 });
add('stool', 'Barhocker', 44, 44, (pen) => stool(pen, WOOD.walnut, 'bar'), { lift: 1.1 });
add('stool', 'Hocker, eckig', 36, 36, (pen) => stool(pen, WOOD.pine, 'square'), { lift: 0.8 });
add('bench', 'Bank (kurz)', 140, 32, (pen) => bench(pen, 140, 32, WOOD.pine), { lift: 0.8 });
add('bench', 'Bank (lang)', 220, 34, (pen) => bench(pen, 220, 34, WOOD.oak), { lift: 0.8 });
add('bench', 'Bank mit Lehne', 160, 46, (pen) => bench(pen, 160, 46, WOOD.walnut, true), { lift: 0.9 });
add('armchair', 'Sessel (rot)', 80, 76, (pen) => armchair(pen, CLOTH.red, WOOD.walnut), { lift: 1.1 });
add('armchair', 'Sessel (grün)', 80, 76, (pen) => armchair(pen, CLOTH.green, WOOD.oak), { lift: 1.1 });
add('armchair', 'Ledersessel', 80, 76, (pen) => armchair(pen, CLOTH.leather, WOOD.ebony, true), { lift: 1.1 });
add('throne', 'Thron (Gold und Samt)', 100, 96, (pen) => throne(pen, false), { lift: 1.5 });
add('throne', 'Steinthron mit Fell', 100, 96, (pen) => throne(pen, true), { lift: 1.5 });
add('divan', 'Diwan (violett)', 180, 74, (pen) => divan(pen, CLOTH.purple, CLOTH.ochre), { lift: 0.9 });
add('divan', 'Diwan (rot)', 180, 74, (pen) => divan(pen, CLOTH.red, CLOTH.cream), { lift: 0.9 });

// Tables
add('tableround', 'Runder Tisch (Eiche)', 120, 120, (pen) => roundTable(pen, 60, WOOD.oak), { lift: 1.4 });
add('tableround', 'Runder Tisch, klein (Nussbaum)', 96, 96, (pen) => roundTable(pen, 48, WOOD.walnut), { lift: 1.4 });
add('tableround', 'Runder Tisch mit Läufer', 134, 134, (pen) => roundTable(pen, 60, WOOD.oak, { runnerTone: CLOTH.red }), { lift: 1.4 });
add('tableround', 'Runder Tisch mit Tischdecke', 134, 134, (pen) => roundTable(pen, 60, WOOD.oak, { tablecloth: CLOTH.cream }), { lift: 1.4 });
add('tableround', 'Runder Tisch mit Kreuzläufer', 154, 154, (pen) => roundTable(pen, 70, WOOD.walnut, { runnerTone: CLOTH.red, cross: true }), { lift: 1.4 });
add('tableoval', 'Ovaler Tisch', 170, 104, (pen) => ovalTable(pen, 85, 52, WOOD.oak), { lift: 1.4 });
add('tableoval', 'Ovaler Tisch mit Läufer', 184, 104, (pen) => ovalTable(pen, 85, 52, WOOD.walnut, { runnerTone: CLOTH.red }), { lift: 1.4 });
add('tableoval', 'Ovaler Tisch mit Tischdecke', 184, 118, (pen) => ovalTable(pen, 85, 52, WOOD.oak, { tablecloth: CLOTH.white }), { lift: 1.4 });
add('tablelong', 'Langer Tisch (Bock)', 240, 102, (pen) => longTable(pen, 240, 90, WOOD.oak, { trestle: true }), { lift: 1.4 });
add('tablelong', 'Langer Tisch mit Läufer', 254, 90, (pen) => longTable(pen, 240, 90, WOOD.walnut, { runnerTone: CLOTH.red }), { lift: 1.4 });
add('tablelong', 'Festtafel mit Tischdecke', 254, 104, (pen) => longTable(pen, 240, 90, WOOD.oak, { tablecloth: CLOTH.white }), { lift: 1.4 });
add('tablesquare', 'Viereckiger Tisch', 90, 90, (pen) => longTable(pen, 90, 90, WOOD.pine), { lift: 1.4 });
add('tablesquare', 'Viereckiger Tisch, kariert gedeckt', 104, 104, (pen) => longTable(pen, 90, 90, WOOD.pine, { tablecloth: CLOTH.cream, check: true }), { lift: 1.4 });
add('tablesmall', 'Beistelltisch, rund', 50, 50, (pen) => roundTable(pen, 25, WOOD.walnut), { lift: 1.1 });
add('tablesmall', 'Beistelltisch, eckig', 46, 46, (pen) => longTable(pen, 46, 46, WOOD.mahogany), { lift: 1.1 });
add('counter', 'Theke, gerade 2 m', 200, BAR_DEPTH, (pen) => counterStraight(pen, 200, WOOD.oak), { lift: 1.5, pad: 'x' });
add('counter', 'Theke, gerade 1 m', 100, BAR_DEPTH, (pen) => counterStraight(pen, 100, WOOD.oak), { lift: 1.5, pad: 'x' });
add('counter', 'Theke, Ecke', BAR_DEPTH, BAR_DEPTH, (pen) => counterCorner(pen, WOOD.oak), { lift: 1.5, pad: 'corner' });
add('counter', 'Theke, Abschluss rund', 40, BAR_DEPTH, (pen) => counterEnd(pen, WOOD.oak), { lift: 1.5, pad: 'end' });
add('counter', 'Theke mit Zapfhähnen 1 m', 100, BAR_DEPTH, (pen) => counterStraight(pen, 100, WOOD.oak, { taps: true }), { lift: 1.5, pad: 'x' });
add('counter', 'Theke mit Durchgang 1 m', 100, BAR_DEPTH, (pen) => counterStraight(pen, 100, WOOD.oak, { flap: true }), { lift: 1.5, pad: 'x' });

// Storage
add('barrel', 'Fass, stehend (Eiche)', 56, 56, (pen) => barrel(pen, 28, WOOD.oak), { lift: 1.3 });
add('barrel', 'Fass, stehend (dunkel)', 60, 60, (pen) => barrel(pen, 30, WOOD.walnut), { lift: 1.3 });
add('barrel', 'Wasserfass', 56, 56, (pen) => barrel(pen, 28, WOOD.oak, { content: 'water' }), { lift: 1.3 });
add('barrel', 'Apfelfass', 56, 56, (pen) => barrel(pen, 28, WOOD.pine, { content: 'apples' }), { lift: 1.3 });
add('barrel', 'Fässchen', 40, 40, (pen) => barrel(pen, 20, WOOD.oak, { hoop: METAL.brass }), { lift: 1 });
add('barrelside', 'Fass, liegend mit Zapfhahn', 96, 62, (pen) => lyingBarrel(pen, WOOD.oak), { lift: 1.2 });
add('barrelrack', 'Fassgestell mit drei Fässern', 196, 110, (pen) => barrelRack(pen), { lift: 1.4 });
add('crate', 'Kiste, geschlossen', 52, 52, (pen) => crate(pen, 52, WOOD.pine), { lift: 1 });
add('crate', 'Kiste mit Äpfeln', 52, 52, (pen) => crate(pen, 52, WOOD.pine, 'apples'), { lift: 1 });
add('crate', 'Kiste mit Flaschen im Stroh', 52, 52, (pen) => crate(pen, 52, WOOD.grey, 'bottles'), { lift: 1 });
add('crate', 'Kistenstapel', 84, 74, (pen) => group(crate(pen, 52, WOOD.oak), 'translate(0 20)')
    + castShadow(pen, rr(32, 4, 48, 48, 2), { dx: 2, dy: 3, blur: 2.4, opacity: 0.45 }) + group(crate(pen, 48, WOOD.pine), 'translate(34 0) rotate(8 24 24)'), { lift: 1.4 });
add('sack', 'Mehlsack', 82, 50, (pen) => lyingSack(pen, CLOTH.linen, { mark: '#8a3a2a', dust: true }), { lift: 0.6 });
add('sack', 'Getreidesack, offen', 60, 60, (pen) => openSack(pen, CLOTH.burlap, 'grain'), { lift: 0.7 });
add('sack', 'Kartoffelsack, offen', 60, 60, (pen) => openSack(pen, CLOTH.burlap, 'potatoes'), { lift: 0.7 });
add('sack', 'Säcke, gestapelt', 118, 86, (pen) => sackPile(pen), { lift: 0.9 });
add('chest', 'Truhe mit Eisenbändern', 90, 56, (pen) => chest(pen, WOOD.oak, METAL.iron), { lift: 0.9 });
add('chest', 'Prunktruhe', 90, 56, (pen) => chest(pen, WOOD.mahogany, METAL.gold, true), { lift: 0.9 });
add('chest', 'Schatztruhe, offen', 90, 80, (pen) => treasureChest(pen), { lift: 0.9 });
add('chest', 'Geldkassette', 50, 38, (pen) => strongbox(pen), { lift: 0.6 });
add('wardrobe', 'Schrank', 120, 62, (pen) => wardrobe(pen, WOOD.walnut), { lift: 2.2 });
add('shelf', 'Regal mit Flaschen', 160, 40, (pen) => shelf(pen, 160, WOOD.oak, GOODS.bottles), { lift: 1.6 });
add('shelf', 'Regal mit Tränken', 140, 40, (pen) => shelf(pen, 140, WOOD.walnut, GOODS.potions), { lift: 1.6 });
add('shelf', 'Bücherregal', 180, 40, (pen) => shelf(pen, 180, WOOD.walnut, GOODS.books), { lift: 1.6 });
add('shelf', 'Regal mit Töpferwaren', 160, 40, (pen) => shelf(pen, 160, WOOD.oak, GOODS.pottery), { lift: 1.6 });
add('shelf', 'Brotregal', 160, 40, (pen) => shelf(pen, 160, WOOD.pine, GOODS.bread), { lift: 1.6 });
add('shelf', 'Regal mit Stoffballen', 160, 40, (pen) => shelf(pen, 160, WOOD.oak, GOODS.cloth), { lift: 1.6 });
add('shelf', 'Kräuterregal', 140, 40, (pen) => shelf(pen, 140, WOOD.grey, GOODS.herbs), { lift: 1.6 });
add('shelf', 'Regal mit Schriftrollen', 140, 40, (pen) => shelf(pen, 140, WOOD.walnut, GOODS.scrolls), { lift: 1.6 });
add('shelf', 'Regal mit Parfüm', 120, 40, (pen) => shelf(pen, 120, WOOD.mahogany, GOODS.perfume), { lift: 1.6 });
add('shelf', 'Schuhregal', 140, 40, (pen) => shelf(pen, 140, WOOD.oak, GOODS.shoes), { lift: 1.6 });
add('mugrow', 'Krugleiste mit Haken', 116, 28, (pen) => mugRow(pen, 6), { lift: 1.2 });
add('weaponrack', 'Waffenständer (Schwerter, Speere)', 142, 66, (pen) => weaponRack(pen, 'blades'), { lift: 1.4 });
add('weaponrack', 'Waffenständer (Äxte, Streitkolben, Schild)', 142, 60, (pen) => weaponRack(pen, 'blunt'), { lift: 1.4 });
add('armourstand', 'Rüstungsständer (Plattenrüstung)', 60, 52, (pen) => armourStand(pen, 'plate'), { lift: 1.8 });
add('armourstand', 'Rüstungsständer (Kettenhemd)', 60, 52, (pen) => armourStand(pen, 'mail'), { lift: 1.8 });

// Kitchen and fire
add('hearth', 'Runde Feuerstelle mit Topf', 170, 170, (pen) => roundHearth(pen), { lift: 0.7 });
add('hearth', 'Feuerstelle mit Bratspiess', 166, 110, (pen) => spitHearth(pen), { lift: 0.8 });
add('fireplace', 'Kamin (Stein)', 180, 96, (pen) => fireplace(pen, false), { lift: 1.2 });
add('fireplace', 'Kamin mit Kessel (Backstein)', 180, 96, (pen) => fireplace(pen, true), { lift: 1.2 });
add('oven', 'Backofen', 150, 146, (pen) => breadOven(pen), { lift: 1.6 });
add('stove', 'Eisenherd', 100, 72, (pen) => stove(pen), { lift: 1.2 });
add('cauldron', 'Kessel über dem Feuer', 92, 90, (pen) => cauldronOnFire(pen, STEW), { lift: 0.9 });
add('cauldron', 'Zauberkessel', 90, 90, (pen) => cauldronOnFire(pen, BREW, true), { lift: 0.9 });
add('washtub', 'Waschzuber', 90, 70, (pen) => washTub(pen), { lift: 0.8 });
add('sink', 'Spülstein mit Abtropfbrett', 110, 60, (pen) => sink(pen), { lift: 1 });
add('woodpile', 'Brennholzstapel', 130, 54, (pen) => woodpile(pen), { lift: 0.8 });

// Lighting
add('candle', 'Kerze auf Halter', 48, 48, (pen) => candle(pen, 'single'), { lift: 0.3 });
add('candle', 'Kerzengruppe', 60, 60, (pen) => candle(pen, 'group'), { lift: 0.3 });
add('candle', 'Standkerze', 60, 60, (pen) => candle(pen, 'stand'), { lift: 1.2 });
add('candelabra', 'Kerzenleuchter, dreiarmig', 70, 62, (pen) => candelabra(pen), { lift: 0.6 });
add('chandelier', 'Kronleuchter (Holzrad)', 140, 140, (pen) => chandelier(pen, false), { lift: 2.4 });
add('chandelier', 'Kronleuchter (Eisenring)', 112, 112, (pen) => chandelier(pen, true), { lift: 2.4 });
add('brazier', 'Feuerschale', 74, 74, (pen) => brazier(pen), { lift: 1.2 });
add('lantern', 'Laterne', 60, 60, (pen) => lantern(pen), { lift: 0.6 });
add('torch', 'Wandfackel', 62, 76, (pen) => wallTorch(pen), { lift: 1.4 });

// Textiles
add('rug', 'Teppich, oval (rot mit Gold)', 252, 160, (pen) => ornamentRug(pen, 240, 160, RUGS.red, { oval: true }), { lift: 0.12 });
add('rug', 'Teppich (rot mit Gold)', 262, 170, (pen) => ornamentRug(pen, 250, 170, RUGS.red), { lift: 0.12 });
add('rug', 'Teppich (blau)', 232, 150, (pen) => ornamentRug(pen, 220, 150, RUGS.blue), { lift: 0.12 });
add('rug', 'Teppich, rund (grün)', 192, 180, (pen) => ornamentRug(pen, 180, 180, RUGS.green, { oval: true }), { lift: 0.12 });
add('rug', 'Läufer (rot)', 312, 80, (pen) => ornamentRug(pen, 300, 80, RUGS.red, { medallions: 3 }), { lift: 0.12 });
add('rug', 'Teppich (violett mit Gold)', 222, 150, (pen) => ornamentRug(pen, 210, 150, RUGS.purple), { lift: 0.12 });
add('rug', 'Flickenteppich', 192, 110, (pen) => ragRug(pen, 180, 110), { lift: 0.12 });
add('rug', 'Geflochtener Teppich, oval', 160, 110, (pen) => braidedRug(pen, 80, 55), { lift: 0.12 });
add('furrug', 'Bärenfell', 200, 156, (pen) => bearRug(pen), { lift: 0.15 });
add('furrug', 'Schaffell', 110, 80, (pen) => sheepskin(pen), { lift: 0.15 });
add('cushion', 'Sitzkissen (rot)', 64, 64, (pen) => floorCushion(pen, CLOTH.red), { lift: 0.4 });
add('cushion', 'Sitzkissen, rund (violett)', 64, 64, (pen) => floorCushion(pen, CLOTH.purple, true), { lift: 0.4 });

// Beds
add('bed', 'Bett (blau)', 96, 200, (pen) => bed(pen, 96, 200, WOOD.oak, CLOTH.blue), { lift: 0.9 });
add('bed', 'Bett (rot)', 96, 200, (pen) => bed(pen, 96, 200, WOOD.walnut, CLOTH.red, { quilt: 'square' }), { lift: 0.9 });
add('bed', 'Bett (grün)', 96, 200, (pen) => bed(pen, 96, 200, WOOD.pine, CLOTH.green), { lift: 0.9 });
add('bed', 'Doppelbett', 160, 210, (pen) => bed(pen, 160, 210, WOOD.walnut, CLOTH.ochre, { pillows: 2, quilt: 'square' }), { lift: 0.9 });
add('bed', 'Himmelbett', 184, 226, (pen) => canopyBed(pen), { lift: 1.4 });
add('bunkbed', 'Etagenbett', 116, 200, (pen) => bunkBed(pen), { lift: 1.6 });
add('strawbed', 'Strohlager', 100, 190, (pen) => strawBedding(pen), { lift: 0.3 });
add('cot', 'Feldbett', 80, 190, (pen) => cot(pen), { lift: 0.7 });
add('hospitalbed', 'Krankenbett', 100, 206, (pen) => hospitalBed(pen), { lift: 0.9 });

// Trade furniture
add('anvil', 'Amboss auf Holzklotz', 80, 52, (pen) => anvil(pen), { lift: 1 });
add('forge', 'Esse mit Blasebalg', 214, 120, (pen) => forge(pen), { lift: 1.2 });
add('grindstone', 'Schleifstein', 82, 62, (pen) => grindstone(pen), { lift: 1 });
add('workbench', 'Werkbank (Zimmermann)', 200, 70, (pen) => workbench(pen, 'carpenter'), { lift: 1.3 });
add('workbench', 'Werkbank (Leder)', 200, 70, (pen) => workbench(pen, 'leather'), { lift: 1.3 });
add('workbench', 'Zuschneidetisch (Schneider)', 200, 70, (pen) => workbench(pen, 'tailor'), { lift: 1.3 });
add('loom', 'Webstuhl', 150, 112, (pen) => loom(pen), { lift: 1.4 });
add('spinningwheel', 'Spinnrad', 90, 60, (pen) => spinningWheel(pen), { lift: 1 });
add('alchemy', 'Alchemietisch', 160, 80, (pen) => alchemyTable(pen), { lift: 1.3 });
add('alchemy', 'Wahrsagetisch mit Kristallkugel', 110, 110, (pen) => seerTable(pen), { lift: 1.3 });
add('lectern', 'Lesepult mit Buch', 60, 50, (pen) => lectern(pen), { lift: 1.4 });
add('altar', 'Altar', 170, 88, (pen) => altar(pen), { lift: 1.2 });
add('altar', 'Hausschrein', 90, 64, (pen) => shrine(pen), { lift: 1.1 });
add('pew', 'Kirchenbank', 240, 52, (pen) => pew(pen), { lift: 1 });
add('bathtub', 'Badezuber (Holz)', 150, 90, (pen) => bathtub(pen, false), { lift: 1 });
add('bathtub', 'Badewanne (Kupfer)', 170, 90, (pen) => bathtub(pen, true), { lift: 1 });
add('massagebench', 'Massageliege', 200, 70, (pen) => massageBench(pen), { lift: 1.1 });
add('barberchair', 'Barbierstuhl', 80, 108, (pen) => group(barberChair(pen), 'translate(0 10)'), { lift: 1.1 });
add('scalecounter', 'Ladentisch mit Waage', 160, 60, (pen) => scaleCounter(pen), { lift: 1.4 });
add('displaycase', 'Vitrine mit Schmuck', 120, 60, (pen) => displayCase(pen, 'jewels'), { lift: 1.3 });
add('displaycase', 'Vitrine mit Kuriositäten', 120, 60, (pen) => displayCase(pen, 'curios'), { lift: 1.3 });
add('cage', 'Käfig', 80, 80, (pen) => cage(pen), { lift: 1.6 });
add('gamblingtable', 'Würfeltisch', 150, 100, (pen) => gamblingTable(pen, 'dice'), { lift: 1.4 });
add('gamblingtable', 'Kartentisch', 100, 100, (pen) => gamblingTable(pen, 'cards'), { lift: 1.4 });
add('stage', 'Bühne mit Rampenlicht', 300, 194, (pen) => stage(pen), { lift: 0.8 });
add('stage', 'Bühnenvorhang', 300, 48, (pen) => curtain(pen), { lift: 1.6 });
add('desk', 'Schreibtisch mit Papieren', 140, 70, (pen) => desk(pen), { lift: 1.3 });
add('maptable', 'Kartentisch mit Landkarte', 180, 120, (pen) => mapTable(pen), { lift: 1.4 });
add('trough', 'Futtertrog mit Heu', 150, 50, (pen) => trough(pen, 'hay'), { lift: 0.8 });
add('trough', 'Wassertrog', 150, 50, (pen) => trough(pen, 'water'), { lift: 0.8 });
add('haybale', 'Heuballen', 100, 56, (pen) => haybale(pen), { lift: 0.9 });
add('potterywheel', 'Töpferscheibe', 92, 100, (pen) => potteryWheel(pen), { lift: 0.9 });
add('mannequin', 'Schneiderpuppe', 60, 56, (pen) => mannequin(pen), { lift: 1.8 });
add('butcherblock', 'Hackklotz mit Beil', 70, 70, (pen) => butcherBlock(pen), { lift: 1.1 });
add('meatrack', 'Fleischhaken mit Schinken', 150, 50, (pen) => meatRack(pen), { lift: 1.4 });
add('brewvat', 'Braubottich', 170, 170, (pen) => brewVat(pen), { lift: 1.5 });
add('tanningrack', 'Gerberrahmen mit Haut', 130, 110, (pen) => tanningRack(pen), { lift: 1.2 });
add('dummy', 'Übungspuppe', 70, 68, (pen) => trainingDummy(pen), { lift: 1.6 });
add('schooldesk', 'Schulpult mit Bank', 130, 60, (pen) => schoolDesk(pen), { lift: 1 });

// Small props
add('plate', 'Gedeck (Teller und Besteck)', 52, 36, (pen) => plateSet(pen), { lift: 0.25 });
add('plate', 'Teller mit Essen', 36, 36, (pen) => plateFood(pen), { lift: 0.25 });
add('plate', 'Schüssel mit Eintopf', 32, 30, (pen) => stewBowl(pen), { lift: 0.3 });
add('mug', 'Bierkrug, voll', 26, 20, (pen) => mugTop(pen, 10, 10, 9), { lift: 0.35 });
add('mug', 'Zinnbecher', 26, 20, (pen) => mugTop(pen, 10, 10, 9, { kind: 'pewter', full: false }), { lift: 0.35 });
add('goblet', 'Kelch mit Wein', 18, 18, (pen) => goblet(pen), { lift: 0.35 });
add('bottle', 'Weinflasche, liegend', 36, 12, (pen) => lyingBottle(pen), { lift: 0.25 });
add('bottle', 'Flaschen', 32, 26, (pen) => bottleGroup(pen), { lift: 0.4 });
add('jug', 'Tonkrug', 28, 24, (pen) => jug(pen), { lift: 0.4 });
add('books', 'Bücherstapel', 36, 30, (pen) => bookStack(pen), { lift: 0.3 });
add('books', 'Offenes Buch', 44, 32, (pen) => bookOpen(pen, 22, 16, 40, 28), { lift: 0.2 });
add('scroll', 'Schriftrolle', 38, 12, (pen) => scrollRoll(pen, 19, 6, 30, 4), { lift: 0.25 });
add('coins', 'Münzhaufen', 28, 24, (pen) => coinPile(pen, 14, 12, 10), { lift: 0.15 });
add('coins', 'Geldbeutel', 30, 30, (pen) => coinPurse(pen), { lift: 0.3 });
add('breadbasket', 'Brotkorb', 48, 36, (pen) => breadBasket(pen), { lift: 0.4 });
add('fruit', 'Obstkorb', 40, 40, (pen) => fruitBasket(pen), { lift: 0.4 });
add('cheese', 'Käselaib, angeschnitten', 30, 30, (pen) => cheese(pen), { lift: 0.3 });
add('roast', 'Braten auf Platte', 50, 36, (pen) => roast(pen), { lift: 0.3 });
add('dice', 'Würfel mit Becher', 30, 22, (pen) => diceCup(pen), { lift: 0.25 });
add('cards', 'Spielkarten', 30, 22, (pen) => cardFan(pen, 15, 18, 0), { lift: 0.15 });
add('potions', 'Tränke', 28, 24, (pen) => potionGroup(pen), { lift: 0.4 });
add('pot', 'Kochtopf', 36, 30, (pen) => cookingPot(pen), { lift: 0.4 });
add('bucket', 'Eimer mit Wasser', 30, 30, (pen) => bucket(pen), { lift: 0.5 });
add('vase', 'Blumenvase', 26, 26, (pen) => flowerVase(pen), { lift: 0.4 });

// Stairs and doors
add('stairs', 'Steintreppe', 120, 200, (pen) => stairs(pen, true), { lift: 0.4 });
add('stairs', 'Holztreppe mit Geländer', 100, 180, (pen) => stairs(pen, false), { lift: 0.6 });
add('door', 'Tür (Holz)', 110, 24, (pen) => door(pen, false), { lift: 0.4 });
add('door', 'Doppeltür', 200, 24, (pen) => door(pen, true), { lift: 0.4 });

// Building the files

/** Margins [left, top, right, bottom] around the picture: room for the drop shadow. */
function margins(lift, pad) {
    const blur = SHADOW.blurBase + SHADOW.blur * lift;
    const near = Math.ceil(blur * 1.2) + 1;
    const right = Math.ceil(SHADOW.dx * lift + blur * 2) + 1;
    const bottom = Math.ceil(SHADOW.dy * lift + blur * 2) + 1;
    if (pad === 'x') return [0, near, 0, bottom];
    if (pad === 'corner') return [0, 0, right, bottom];
    if (pad === 'end') return [0, near, right, bottom];
    return [near, near, right, bottom];
}

function build({ key, w, h, draw, lift, pad }) {
    const pen = new Pen(key, seedOf(key));
    const art = draw(pen);
    const { under = '', body = '', over = '' } = typeof art === 'string' ? { body: art } : art;
    const [left, top, right, bottom] = margins(lift, pad);
    const width = w + left + right;
    const height = h + top + bottom;
    let shadowed = body;
    if (lift > 0) {
        const id = pen.id('s');
        const blur = SHADOW.blurBase + SHADOW.blur * lift;
        pen.defs.push(`<filter id="${id}" filterUnits="userSpaceOnUse" x="${-left}" y="${-top}" width="${width}" height="${height}" color-interpolation-filters="sRGB">`
            + `<feGaussianBlur in="SourceAlpha" stdDeviation="${f(blur)}"/><feOffset dx="${f(SHADOW.dx * lift)}" dy="${f(SHADOW.dy * lift)}"/>`
            + `<feComponentTransfer><feFuncA type="linear" slope="${SHADOW.alpha}"/></feComponentTransfer>`
            + '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>');
        shadowed = `<g filter="url(#${id})">${body}</g>`;
    }
    const defs = pen.defs.length > 0 ? `<defs>${pen.defs.join('')}</defs>` : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${defs}`
        + `<g transform="translate(${left} ${top})">${under}${shadowed}${over}</g></svg>\n`;
    return { svg, width, height };
}

const round2 = (n) => Math.round(n * 100) / 100;

if (DEFINITIONS.length > MAX_STAMPS) throw new Error(`interiorStamps: ${DEFINITIONS.length} stamps, at most ${MAX_STAMPS}`);

export const interiorStamps = DEFINITIONS.map((definition) => {
    const { svg, width, height } = build(definition);
    const longer = Math.max(width, height) / PX;
    const cells = (pixels) => Math.max(1, Math.ceil((SIZE_RANGE[1] * pixels) / PX / CELL_METERS - 1e-9));
    return {
        key: definition.key,
        name: definition.name,
        section: SECTION,
        mapTypes: MAP_TYPES,
        size: [round2(SIZE_RANGE[0] * longer), round2(SIZE_RANGE[1] * longer)],
        cells: [cells(width), cells(height)],
        flag: null,
        body: svg,
    };
});
