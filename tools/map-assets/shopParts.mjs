// Drawing parts of the purpose buildings (shopTypeStamps.mjs) in the style "Standard". A Scene collects the
// unshadowed ground and the shadowed buildings of one stamp; every method takes meters (one meter is PX pixels, the
// same scale as the house series). ICON holds the marks of the trades for the sign boards.

import {
    circlePoints, EARTH, fencePosts, INK, LEAF, r1, rect, STONE, trees, WOOD,
} from './handDrawnStamps.mjs';
import {
    blend, chimneyAt, frontStairs, groundPatch, haystack, PX, ROOF_COLORS, roofWing, sheet, shedRoof,
} from './townHouseStamps.mjs';

const MARGIN = { left: 10, top: 10, right: 14, bottom: 14 };

const COLORS = {
    ...ROOF_COLORS,
    purple: { light: '#9384b8', dark: '#6f6194', paint: '#b2a5d3' },
    copper: { light: '#8fbcaa', dark: '#679784', paint: '#b0d6c7' },
    crimson: { light: '#bd6464', dark: '#954446', paint: '#d68a88' },
    gold: { light: '#d9b45f', dark: '#b08c3f', paint: '#ecd08d' },
    stone: { light: '#c9c5bc', dark: '#a29e96', paint: '#e0ddd5' },
};
const WATER = '#5d8fb8';
const WATER_LIGHT = '#9cc3e0';
const GOLD = '#e0b44c';
const IRON = '#5b5957';
const STEEL = '#a4abb3';
const BRICK = '#b86a4f';
const CLOTH = ['#b0413e', '#3f6fa8', '#d9b45f', '#5f8f4e', '#8a5aa0', '#e8e0cf'];
const GROUND = {
    cobble: [STONE.light, STONE.dark],
    paving: ['#d8d2c4', '#a39d90'],
    earth: [EARTH.light, EARTH.mid],
    grass: ['#9db36f', LEAF.dark],
    sand: ['#e3cf9f', '#b99a62'],
    garden: ['#8a6443', EARTH.dark],
};
/** Ground marks per square meter. */
const GROUND_DENSITY = 0.35;

// Scene: collects the unshadowed ground and the shadowed buildings; every method takes meters.

class Scene {
    constructor(pen) {
        this.pen = pen;
        this.ground = [];
        this.body = [];
    }

    p([x, y]) {
        return [MARGIN.left + x * PX, MARGIN.top + y * PX];
    }

    box(x, y, w, h) {
        return rect(MARGIN.left + x * PX, MARGIN.top + y * PX, w * PX, h * PX);
    }

    add(...svg) {
        this.body.push(...svg);
        return this;
    }

    floor(...svg) {
        this.ground.push(...svg);
        return this;
    }

    /** Builds the document; w and h: size of the composition in meters. */
    finish(w, h) {
        const width = MARGIN.left + w * PX + MARGIN.right;
        const height = MARGIN.top + h * PX + MARGIN.bottom;
        return { body: sheet(this.pen, width, height, this.body.join(''), { ground: this.ground.join('') }), width, height };
    }

    // Ground

    area(points, kind) {
        const [fill, mark] = GROUND[kind];
        const xs = points.map(([x]) => x);
        const ys = points.map(([, y]) => y);
        const size = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
        return this.floor(groundPatch(this.pen, points.map((point) => this.p(point)), fill, mark, Math.max(4, Math.round(size * GROUND_DENSITY))));
    }

    yard(x, y, w, h, kind) {
        return this.area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], kind);
    }

    /** Footpath: a light band with a darker edge. */
    path(points, width = 1.4, kind = 'earth') {
        const [fill, edge] = GROUND[kind];
        const d = points.map((point) => this.p(point));
        return this.floor(this.pen.line(d, { width: width * PX + 3, stroke: blend(edge, fill, 0.4), amount: 0.6 })
            + this.pen.line(d, { width: width * PX, stroke: fill, amount: 0.6 }));
    }

    // Roofs and building parts

    wing(x, y, w, h, color, options = {}) {
        return this.add(roofWing(this.pen, ...this.p([x, y]), w * PX, h * PX, COLORS[color], { thatch: color === 'ochre', ...options }));
    }

    shed(x, y, w, h, color, high) {
        return this.add(shedRoof(this.pen, ...this.p([x, y]), w * PX, h * PX, COLORS[color], high));
    }

    chimney(x, y) {
        return this.add(chimneyAt(this.pen, ...this.p([x, y])));
    }

    /** Wooden front stairs below the eave at y. */
    door(x, y) {
        return this.add(frontStairs(this.pen, ...this.p([x, y])));
    }

    /** Wide stone steps below the eave at y (public buildings). */
    steps(x, y, w, d = 1.6, count = 3) {
        const parts = Array.from({ length: count }, (_, i) => {
            const share = d / count;
            return this.pen.shape(this.box(x - i * 0.3, y + i * share, w + i * 0.6, share), i % 2 === 0 ? STONE.top : STONE.light, { width: 2, amount: 0.3 });
        });
        return this.add(parts.reverse().join(''));
    }

    /** Flat stone roof with a parapet. */
    flat(x, y, w, h, fill = STONE.light) {
        const outer = this.box(x, y, w, h);
        const inner = this.box(x + 0.5, y + 0.5, w - 1, h - 1);
        return this.add(this.pen.shape(outer, fill, { amount: 0.8 })
            + this.pen.paint(outer, STONE.dark, Math.max(3, Math.round(w * h * 0.25)), { length: 8, angle: 0.2, spread: 1.2, opacity: 0.3 })
            + this.pen.shape(inner, 'none', { width: 1.8, amount: 0.4, stroke: blend(INK, fill, 0.45) }));
    }

    /** Round part with a light upper left half (dome, cone, tank). */
    roundShade(cx, cy, r, colors) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        const lightHalf = circlePoints(X, Y, R, 18, Math.PI * 0.75, Math.PI * 1.75);
        return this.pen.shape(circlePoints(X, Y, R, 30), colors.dark, { width: 2.8, amount: 0.5 })
            + this.pen.fillOnly(lightHalf, colors.light)
            + this.pen.paint(circlePoints(X, Y, R, 20), colors.paint, Math.max(3, Math.round(r * r * 1.5)), { length: 8, angle: 0.8, spread: 1.4, opacity: 0.35 });
    }

    /** Dome on a stone drum: ribs and a small lantern at the top. */
    dome(cx, cy, r, color, ribs = 12) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        const colors = COLORS[color];
        const ribLines = circlePoints(X, Y, R * 0.8, ribs).map(([px, py]) => this.pen.line([[X + (px - X) * 0.22, Y + (py - Y) * 0.22], [px, py]], { width: 1.8, amount: 0.3, stroke: blend(colors.dark, INK, 0.5) }));
        return this.add(this.pen.shape(circlePoints(X, Y, R, 32), STONE.mid, { amount: 0.6 })
            + this.roundShade(cx, cy, r * 0.84, colors)
            + ribLines.join('')
            + this.pen.shape(circlePoints(X, Y, R * 0.2, 12), STONE.top, { width: 2.2, amount: 0.2 })
            + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.07)}" fill="${GOLD}" stroke="${INK}" stroke-width="1.2"/>`);
    }

    /** Round tower with a conical roof; merlons: battlement ring instead of an eave. */
    cone(cx, cy, r, color, { merlons = false, finial = true } = {}) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        const colors = COLORS[color];
        const rays = circlePoints(X, Y, R * 0.8, Math.max(10, Math.round(r * 4))).map(([px, py]) => this.pen.line([[X + (px - X) * 0.2, Y + (py - Y) * 0.2], [px, py]], { width: 1.5, amount: 0.4, stroke: blend(colors.dark, INK, 0.45) }));
        const ring = merlons
            ? circlePoints(X, Y, R * 0.93, Math.max(10, Math.round(r * 5))).map(([px, py]) => `<rect x="${r1(px - 2.6)}" y="${r1(py - 2.6)}" width="5.2" height="5.2" fill="${STONE.top}" stroke="${INK}" stroke-width="1.4"/>`).join('')
            : '';
        return this.add(this.pen.shape(circlePoints(X, Y, R, 32), STONE.mid, { amount: 0.6 })
            + ring
            + this.roundShade(cx, cy, r * (merlons ? 0.74 : 0.9), colors)
            + rays.join('')
            + (finial ? `<circle cx="${r1(X)}" cy="${r1(Y)}" r="3" fill="${GOLD}" stroke="${INK}" stroke-width="1.4"/>` : ''));
    }

    /** Half cone at the end of a nave (apse); side: 'top' or 'bottom'. */
    apse(cx, y, r, color, side = 'top') {
        const [X, Y] = this.p([cx, y]);
        const R = r * PX;
        const colors = COLORS[color];
        const [from, to] = side === 'top' ? [Math.PI, Math.PI * 2] : [0, Math.PI];
        const arc = circlePoints(X, Y, R, 16, from, to);
        const rays = circlePoints(X, Y, R * 0.9, 7, from + 0.2, to - 0.2).map((point) => this.pen.line([[X, Y], point], { width: 1.6, amount: 0.3, stroke: blend(colors.dark, INK, 0.4) }));
        return this.add(this.pen.shape(arc, colors.dark, { amount: 0.6 })
            + this.pen.fillOnly(circlePoints(X, Y, R * 0.95, 10, from, (from + to) / 2).concat([[X, Y]]), colors.light)
            + rays.join(''));
    }

    /** Golden cross lying on a roof (church, chapel). */
    cross(cx, cy, s = 1.6) {
        const [X, Y] = this.p([cx, cy]);
        const S = s * PX;
        const t = S * 0.2;
        return this.add(this.pen.shape(rect(X - t / 2, Y - S / 2, t, S), GOLD, { width: 1.8, amount: 0.2 })
            + this.pen.shape(rect(X - S * 0.36, Y - S * 0.22, S * 0.72, t), GOLD, { width: 1.8, amount: 0.2 }));
    }

    /** Free standing columns in a row (portico, arcade). */
    columns(x, y, w, count, r = 0.42) {
        return this.add(Array.from({ length: count }, (_, i) => {
            const [X, Y] = this.p([x + (w * (i + 0.5)) / count, y]);
            return this.pen.shape(circlePoints(X, Y, r * PX, 12), STONE.top, { width: 2.2, amount: 0.2 })
                + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(r * PX * 0.5)}" fill="none" stroke="${STONE.dark}" stroke-width="1.4"/>`;
        }).join(''));
    }

    /** Glass house: light panes in a grid with plants under them. */
    glasshouse(x, y, w, h) {
        const outline = this.box(x, y, w, h);
        const ribs = Array.from({ length: Math.max(1, Math.round(w / 1.2)) - 1 }, (_, i) => {
            const rx = x + ((i + 1) * w) / Math.round(w / 1.2);
            return this.pen.line([this.p([rx, y]), this.p([rx, y + h])], { width: 1.4, amount: 0.2, stroke: '#46617a' });
        }).join('');
        const plants = Array.from({ length: Math.round(w * h * 0.6) }, () => {
            const [X, Y] = this.p([x + this.pen.between(0.4, w - 0.4), y + this.pen.between(0.4, h - 0.4)]);
            return `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(this.pen.between(2.5, 4.5))}" fill="${LEAF.light}" opacity="0.55"/>`;
        }).join('');
        return this.add(this.pen.shape(outline, '#d6e7ee', { width: 2.8, amount: 0.4 })
            + plants
            + this.pen.line([this.p([x, y + h / 2]), this.p([x + w, y + h / 2])], { width: 2, amount: 0.3, stroke: '#46617a' })
            + ribs
            + this.pen.paint(outline, '#ffffff', Math.round(w * h * 0.4), { length: 10, angle: -0.8, spread: 0.1, opacity: 0.5 }));
    }

    /** Striped canvas in front of a wall: x, y = upper left corner at the eave, depth towards the street. */
    awning(x, y, w, depth, colorA, colorB = '#f1ead8') {
        const count = Math.max(3, Math.round(w / 0.7));
        const stripe = w / count;
        const stripes = Array.from({ length: count }, (_, i) =>
            this.pen.fillOnly(this.box(x + i * stripe, y, stripe, depth), i % 2 === 0 ? colorA : colorB)).join('');
        const scallops = Array.from({ length: count }, (_, i) => {
            const [X, Y] = this.p([x + (i + 0.5) * stripe, y + depth]);
            return `<path d="M${r1(X - (stripe * PX) / 2)} ${r1(Y)} A${r1((stripe * PX) / 2)} ${r1((stripe * PX) / 2.6)} 0 0 0 ${r1(X + (stripe * PX) / 2)} ${r1(Y)}" fill="${i % 2 === 0 ? colorA : colorB}" stroke="${INK}" stroke-width="2"/>`;
        }).join('');
        return this.add(stripes + scallops + this.pen.shape(this.box(x, y, w, depth), 'none', { width: 2.6, amount: 0.4 }));
    }

    // Signs: a board in front of the door with the mark of the trade.

    sign(cx, y, icon) {
        const [X, Y] = this.p([cx, y]);
        const w = 1.9 * PX;
        const h = 1.25 * PX;
        return this.add(this.pen.line([[X - w * 0.3, Y - 3], [X - w * 0.3, Y + 2]], { width: 2.2, amount: 0.1 })
            + this.pen.line([[X + w * 0.3, Y - 3], [X + w * 0.3, Y + 2]], { width: 2.2, amount: 0.1 })
            + this.pen.shape(rect(X - w / 2, Y + 1, w, h), WOOD.light, { width: 2.2, amount: 0.3 })
            + icon(X, Y + 1 + h / 2, h * 0.36));
    }

    // Yard props

    barrels(list, r = 0.45) {
        return this.add(list.map(([x, y]) => {
            const [X, Y] = this.p([x, y]);
            const R = r * PX;
            return `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R)}" fill="${WOOD.mid}" stroke="${INK}" stroke-width="2.2"/>`
                + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.62)}" fill="none" stroke="${WOOD.dark}" stroke-width="1.6"/>`
                + `<circle cx="${r1(X - R * 0.25)}" cy="${r1(Y - R * 0.25)}" r="${r1(R * 0.22)}" fill="${WOOD.light}" opacity="0.7"/>`;
        }).join(''));
    }

    crates(list, s = 0.9) {
        return this.add(list.map(([x, y]) => {
            const [X, Y] = this.p([x, y]);
            const S = s * PX;
            return this.pen.shape(rect(X, Y, S, S), WOOD.light, { width: 2, amount: 0.3 })
                + this.pen.line([[X + 2, Y + 2], [X + S - 2, Y + S - 2]], { width: 1.4, amount: 0.2 })
                + this.pen.line([[X + S - 2, Y + 2], [X + 2, Y + S - 2]], { width: 1.4, amount: 0.2 });
        }).join(''));
    }

    sacks(list, fill = '#e6d8b5') {
        return this.add(list.map(([x, y]) => {
            const [X, Y] = this.p([x, y]);
            const a = this.pen.between(-40, 40);
            return `<g transform="rotate(${r1(a)} ${r1(X)} ${r1(Y)})"><ellipse cx="${r1(X)}" cy="${r1(Y)}" rx="${r1(0.42 * PX)}" ry="${r1(0.32 * PX)}" fill="${fill}" stroke="${INK}" stroke-width="1.8"/>`
                + `<path d="M${r1(X + 0.3 * PX)} ${r1(Y - 2)} l3 2 l-3 2" fill="none" stroke="${INK}" stroke-width="1.4"/></g>`;
        }).join(''));
    }

    /** Big open vat with staves and a sun-like centre. */
    vat(cx, cy, r) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        const spokes = circlePoints(X, Y, R * 0.55, 10).map((point) => this.pen.line([[X, Y], point], { width: 1.6, amount: 0.2, stroke: WOOD.dark }));
        return this.add(`<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R)}" fill="${WOOD.mid}" stroke="${INK}" stroke-width="3.2"/>`
            + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.8)}" fill="#b98f5f" stroke="${WOOD.dark}" stroke-width="2"/>`
            + spokes.join('')
            + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.16)}" fill="${WOOD.light}" stroke="${INK}" stroke-width="1.6"/>`);
    }

    /** Open tub with water (bath tub, wash tub, felt tub). */
    tub(cx, cy, r, water = WATER) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        return this.add(`<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R)}" fill="${WOOD.mid}" stroke="${INK}" stroke-width="2.6"/>`
            + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.78)}" fill="${water}" stroke="${WOOD.dark}" stroke-width="1.6"/>`
            + `<path d="M${r1(X - R * 0.4)} ${r1(Y - R * 0.1)} q${r1(R * 0.2)} ${r1(-R * 0.15)} ${r1(R * 0.4)} 0" fill="none" stroke="${WATER_LIGHT}" stroke-width="1.6" stroke-linecap="round"/>`);
    }

    /** Stone basin with water; round when w equals h and round is set. */
    pool(x, y, w, h, { round = false } = {}) {
        const outer = round ? circlePoints(...this.p([x + w / 2, y + h / 2]), (w / 2) * PX, 28) : this.box(x, y, w, h);
        const inner = round ? circlePoints(...this.p([x + w / 2, y + h / 2]), (w / 2 - 0.5) * PX, 26) : this.box(x + 0.5, y + 0.5, w - 1, h - 1);
        const waves = Array.from({ length: Math.max(2, Math.round((w * h) / 6)) }, () => {
            const [X, Y] = this.p([x + this.pen.between(w * 0.25, w * 0.75), y + this.pen.between(h * 0.25, h * 0.75)]);
            return `<path d="M${r1(X - 5)} ${r1(Y)} q2.5 -2.5 5 0 t5 0" fill="none" stroke="${WATER_LIGHT}" stroke-width="1.6" stroke-linecap="round"/>`;
        }).join('');
        return this.floor(this.pen.shape(outer, STONE.top, { width: 2.8, amount: 0.4 })
            + this.pen.shape(inner, WATER, { width: 2, amount: 0.3 })
            + waves);
    }

    trough(x, y, w, h) {
        return this.add(this.pen.shape(this.box(x, y, w, h), WOOD.mid, { width: 2.2, amount: 0.3 })
            + this.pen.shape(this.box(x + 0.15, y + 0.15, w - 0.3, h - 0.3), WATER, { width: 1.2, amount: 0.2 }));
    }

    /** Log pile: long logs side by side, cut ends on the left. */
    logs(x, y, w, h) {
        const count = Math.max(2, Math.round(h / 0.35));
        const step = h / count;
        return this.add(Array.from({ length: count }, (_, i) => {
            const [X, Y] = this.p([x, y + i * step]);
            return this.pen.shape(rect(X, Y, w * PX, step * PX), i % 2 === 0 ? WOOD.mid : '#b08657', { width: 1.6, amount: 0.3 })
                + `<circle cx="${r1(X + 2)}" cy="${r1(Y + (step * PX) / 2)}" r="${r1((step * PX) / 2.2)}" fill="${WOOD.light}" stroke="${INK}" stroke-width="1.2"/>`;
        }).join(''));
    }

    /** Stack of planks or staves along the x axis. */
    planks(x, y, w, h, fill = WOOD.light) {
        const count = Math.max(2, Math.round(h / 0.25));
        return this.add(this.pen.shape(this.box(x, y, w, h), fill, { width: 2, amount: 0.3 })
            + Array.from({ length: count - 1 }, (_, i) => this.pen.line([this.p([x + 0.1, y + ((i + 1) * h) / count]), this.p([x + w - 0.1, y + ((i + 1) * h) / count])], { width: 1.1, amount: 0.2, stroke: WOOD.dark })).join(''));
    }

    /** Bales (straw: ochre, wool: light grey) with two ties. */
    bales(list, fill = PALETTE_STRAW, w = 1.2, h = 0.8) {
        return this.add(list.map(([x, y]) => this.pen.shape(this.box(x, y, w, h), fill, { width: 2, amount: 0.3 })
            + [0.3, 0.7].map((t) => this.pen.line([this.p([x + w * t, y + 0.05]), this.p([x + w * t, y + h - 0.05])], { width: 1.3, amount: 0.1, stroke: '#6b5434' })).join('')).join(''));
    }

    hay(cx, cy, r) {
        return this.add(haystack(this.pen, ...this.p([cx, cy]), r * PX));
    }

    trees(list) {
        return this.add(trees(this.pen, list.map(([x, y, r]) => [...this.p([x, y]), r * PX])));
    }

    /** Garden bed with rows of plants. */
    bed(x, y, w, h, plant = LEAF.light, flower = null) {
        const rows = Math.max(1, Math.round(h / 0.6));
        const perRow = Math.max(2, Math.round(w / 0.5));
        const dots = Array.from({ length: rows }, (_, row) => Array.from({ length: perRow }, (_, i) => {
            const [X, Y] = this.p([x + ((i + 0.5) * w) / perRow, y + ((row + 0.5) * h) / rows]);
            const color = flower && (i + row) % 3 === 0 ? flower : plant;
            return `<circle cx="${r1(X + this.pen.jitter(1))}" cy="${r1(Y + this.pen.jitter(1))}" r="${r1(this.pen.between(2, 3.2))}" fill="${color}" stroke="${LEAF.ink}" stroke-width="0.8"/>`;
        }).join('')).join('');
        return this.floor(this.pen.shape(this.box(x, y, w, h), EARTH.mid, { width: 2, amount: 0.3 }) + dots);
    }

    fence(points, { closed = false, spacing = 1.2 } = {}) {
        const d = points.map((point) => this.p(point));
        const line = closed ? [...d, d[0]] : d;
        const post = ([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="3.2" fill="${WOOD.light}" stroke="${INK}" stroke-width="1.6"/>`;
        const posts = closed ? fencePosts(this.pen, d, spacing * PX)
            : d.slice(0, -1).map((point, i) => {
                const [bx, by] = d[i + 1];
                const count = Math.max(1, Math.round(Math.hypot(bx - point[0], by - point[1]) / (spacing * PX)));
                return Array.from({ length: count }, (_, k) => post([point[0] + ((bx - point[0]) * k) / count, point[1] + ((by - point[1]) * k) / count])).join('');
            }).join('') + post(d.at(-1));
        return this.add(this.pen.line(line, { width: 2.2, amount: 0.4, stroke: WOOD.dark }) + posts);
    }

    // More yard props of single trades

    chest(x, y, { gold = false } = {}) {
        const [X, Y] = this.p([x, y]);
        const W = 1.1 * PX;
        const H = 0.7 * PX;
        return this.add(this.pen.shape(rect(X, Y, W, H), '#8b5a2b', { width: 2, amount: 0.2 })
            + (gold ? `<ellipse cx="${r1(X + W / 2)}" cy="${r1(Y + H / 2)}" rx="${r1(W * 0.38)}" ry="${r1(H * 0.3)}" fill="${GOLD}" stroke="${INK}" stroke-width="1.2"/>`
                + [[0.3, 0.4], [0.55, 0.6], [0.7, 0.35]].map(([u, v]) => `<circle cx="${r1(X + W * u)}" cy="${r1(Y + H * v)}" r="1.6" fill="#fff3b0"/>`).join('')
                : `<rect x="${r1(X)}" y="${r1(Y + H * 0.42)}" width="${r1(W)}" height="${r1(H * 0.16)}" fill="${GOLD}"/>`
                + `<rect x="${r1(X + W / 2 - 2)}" y="${r1(Y + H * 0.34)}" width="4" height="${r1(H * 0.32)}" fill="${GOLD}" stroke="${INK}" stroke-width="0.8"/>`));
    }

    /** Brick oven dome with a chimney and a dark mouth towards the street. */
    oven(cx, cy, r = 1.4, color = BRICK) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        const bricks = [0.45, 0.75].map((share) => `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * share)}" fill="none" stroke="${blend(color, INK, 0.4)}" stroke-width="1.2" stroke-dasharray="4 3"/>`).join('');
        return this.add(this.pen.shape(rect(X - R * 0.35, Y + R * 0.7, R * 0.7, R * 0.45), '#2c2622', { width: 2, amount: 0.2 })
            + this.roundShade(cx, cy, r, { light: blend(color, '#ffffff', 0.18), dark: color, paint: blend(color, '#ffffff', 0.35) })
            + bricks + chimneyAt(this.pen, X, Y));
    }

    /** Big kettle on a fire; liquid: colour of the content. */
    cauldron(cx, cy, r = 0.7, liquid = '#6fae4e') {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        const flames = circlePoints(X, Y, R * 1.15, 7).map(([px, py]) => `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(R * 0.22)}" fill="#ff8a2a"/>`).join('');
        return this.add(flames + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R)}" fill="#3b3836" stroke="${INK}" stroke-width="2.6"/>`
            + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.75)}" fill="${liquid}"/>`
            + `<circle cx="${r1(X - R * 0.25)}" cy="${r1(Y - R * 0.2)}" r="${r1(R * 0.14)}" fill="#ffffff" opacity="0.6"/><circle cx="${r1(X + R * 0.2)}" cy="${r1(Y + R * 0.15)}" r="${r1(R * 0.1)}" fill="#ffffff" opacity="0.5"/>`);
    }

    /** Pottery kiln: brick beehive with a dark fire hole. */
    kiln(cx, cy, r = 1.5) {
        return this.oven(cx, cy, r, '#a5583f');
    }

    /** Rows of clay pots and jugs. */
    pots(x, y, w, h) {
        return this.add(grid(x, y, w, h, 0.75).map(([px, py], i) => {
            const [X, Y] = this.p([px, py]);
            const R = (i % 3 === 0 ? 0.32 : 0.24) * PX;
            const fill = ['#c2703f', '#a85a33', '#d79a62'][i % 3];
            return `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R)}" fill="${fill}" stroke="${INK}" stroke-width="1.6"/><circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.45)}" fill="#3b2a20"/>`;
        }).join(''));
    }

    /** Hanging rack (meat, game, herbs): a beam with shapes hanging from it. */
    hangRack(x, y, w, kind = 'meat') {
        const [X, Y] = this.p([x, y]);
        const W = w * PX;
        const count = Math.max(2, Math.round(w / 0.6));
        const items = Array.from({ length: count }, (_, i) => {
            const ix = X + ((i + 0.5) * W) / count;
            if (kind === 'herbs') return `<path d="M${r1(ix)} ${r1(Y)} l-3.5 9 h7 Z" fill="${i % 2 ? LEAF.light : '#8fae5f'}" stroke="${INK}" stroke-width="1.1"/>`;
            if (kind === 'game') return `<ellipse cx="${r1(ix)}" cy="${r1(Y + 7)}" rx="3.4" ry="7.5" fill="${i % 2 ? '#8a6a4a' : '#6e5a48'}" stroke="${INK}" stroke-width="1.2"/>`;
            return `<path d="M${r1(ix - 3.5)} ${r1(Y + 2)} Q${r1(ix)} ${r1(Y - 1)} ${r1(ix + 3.5)} ${r1(Y + 2)} L${r1(ix + 4.5)} ${r1(Y + 9)} Q${r1(ix)} ${r1(Y + 13)} ${r1(ix - 4.5)} ${r1(Y + 9)} Z" fill="${i % 2 ? '#c8605a' : '#d88078'}" stroke="${INK}" stroke-width="1.2"/>`;
        }).join('');
        return this.add(items + this.pen.line([[X, Y], [X + W, Y]], { width: 3, amount: 0.2, stroke: WOOD.dark })
            + [X, X + W].map((px) => `<circle cx="${r1(px)}" cy="${r1(Y)}" r="3" fill="${WOOD.mid}" stroke="${INK}" stroke-width="1.4"/>`).join(''));
    }

    /** Hide stretched in a wooden frame (tannery, game dealer). */
    pelt(cx, cy, s = 1, fill = '#a07850') {
        const [X, Y] = this.p([cx, cy]);
        const S = s * PX;
        return this.add(this.pen.shape(rect(X - S * 0.75, Y - S * 0.75, S * 1.5, S * 1.5), 'none', { width: 2.2, amount: 0.2, stroke: WOOD.dark })
            + `<path d="M${r1(X - S * 0.25)} ${r1(Y - S * 0.6)} Q${r1(X)} ${r1(Y - S * 0.45)} ${r1(X + S * 0.25)} ${r1(Y - S * 0.6)} L${r1(X + S * 0.6)} ${r1(Y - S * 0.35)} L${r1(X + S * 0.35)} ${r1(Y)} L${r1(X + S * 0.6)} ${r1(Y + S * 0.5)} L${r1(X)} ${r1(Y + S * 0.62)} L${r1(X - S * 0.6)} ${r1(Y + S * 0.5)} L${r1(X - S * 0.35)} ${r1(Y)} L${r1(X - S * 0.6)} ${r1(Y - S * 0.35)} Z" fill="${fill}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`);
    }

    /** Square pit with liquid (tannery pits, dye pits, ink vats). */
    pit(x, y, s, liquid) {
        return this.floor(this.pen.shape(this.box(x, y, s, s), STONE.mid, { width: 2.4, amount: 0.3 })
            + this.pen.shape(this.box(x + 0.25, y + 0.25, s - 0.5, s - 0.5), liquid, { width: 1.4, amount: 0.2 }));
    }

    /** Loom: a wooden frame with warp threads and a coloured cloth. */
    loom(x, y, color) {
        const [X, Y] = this.p([x, y]);
        const W = 1.8 * PX;
        const H = 1.3 * PX;
        const threads = Array.from({ length: 7 }, (_, i) => `<path d="M${r1(X + 4 + i * ((W - 8) / 6))} ${r1(Y + 3)} V${r1(Y + H * 0.5)}" stroke="#f1ead8" stroke-width="1"/>`).join('');
        return this.add(this.pen.shape(rect(X, Y, W, H), '#6b5434', { width: 2.2, amount: 0.2 })
            + threads + this.pen.shape(rect(X + 3, Y + H * 0.5, W - 6, H * 0.42), color, { width: 1.4, amount: 0.2 }));
    }

    /** Rolled cloth bolts side by side. */
    bolts(x, y, colors) {
        return this.add(colors.map((color, i) => {
            const [X, Y] = this.p([x + i * 0.45, y]);
            return `<rect x="${r1(X)}" y="${r1(Y)}" width="${r1(0.4 * PX)}" height="${r1(1.3 * PX)}" rx="3" fill="${color}" stroke="${INK}" stroke-width="1.5"/>`
                + `<ellipse cx="${r1(X + 0.2 * PX)}" cy="${r1(Y + 1.3 * PX)}" rx="${r1(0.2 * PX)}" ry="2" fill="${blend(color, '#000000', 0.25)}"/>`;
        }).join(''));
    }

    /** Two trestles with a plank on them. */
    sawhorse(x, y) {
        const [X, Y] = this.p([x, y]);
        return this.add(`<path d="M${r1(X - 4)} ${r1(Y - 10)} L${r1(X + 4)} ${r1(Y + 10)} M${r1(X + 4)} ${r1(Y - 10)} L${r1(X - 4)} ${r1(Y + 10)}" stroke="${WOOD.dark}" stroke-width="2.4"/>`
            + `<path d="M${r1(X + 22)} ${r1(Y - 10)} L${r1(X + 30)} ${r1(Y + 10)} M${r1(X + 30)} ${r1(Y - 10)} L${r1(X + 22)} ${r1(Y + 10)}" stroke="${WOOD.dark}" stroke-width="2.4"/>`
            + this.pen.shape(rect(X - 8, Y - 4, 46, 8), WOOD.light, { width: 1.8, amount: 0.2 }));
    }

    /** Roof truss lying in the yard (carpenter). */
    truss(x, y, w) {
        const corners = [this.p([x, y + 1.6]), this.p([x + w / 2, y]), this.p([x + w, y + 1.6])];
        return this.add(this.pen.line([...corners, corners[0]], { width: 6, amount: 0.3 })
            + this.pen.line([...corners, corners[0]], { width: 3.4, amount: 0.3, stroke: WOOD.light })
            + this.pen.line([corners[1], this.p([x + w / 2, y + 1.6])], { width: 3, amount: 0.2, stroke: WOOD.mid }));
    }

    drum(cx, cy, r = 0.5) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        return this.add(`<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R)}" fill="#b0413e" stroke="${INK}" stroke-width="2"/>`
            + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.75)}" fill="#efe4c8" stroke="${INK}" stroke-width="1.2"/>`
            + circlePoints(X, Y, R * 0.88, 8).map(([px, py]) => `<circle cx="${r1(px)}" cy="${r1(py)}" r="1.2" fill="${GOLD}"/>`).join(''));
    }

    /** Pair of boots. */
    boots(x, y, color = '#6e4a2e') {
        const [X, Y] = this.p([x, y]);
        return this.add([0, 7].map((dx) => `<path d="M${r1(X + dx)} ${r1(Y - 5)} h5 v7 q0 4 -2.5 4 q-2.5 0 -2.5 -4 Z" fill="${color}" stroke="${INK}" stroke-width="1.3"/>`).join(''));
    }

    /** Animals in a pen: sheep (white), pig (pink), goat (brown). */
    animal(x, y, kind = 'sheep', angle = 0) {
        const [X, Y] = this.p([x, y]);
        const look = { sheep: ['#f1ece0', '#3b3632', 6, 4.6], pig: ['#e8a8a0', '#d48a82', 6, 4], goat: ['#a8845e', '#5d4636', 5.6, 3.4] }[kind];
        return this.add(`<g transform="rotate(${angle} ${r1(X)} ${r1(Y)})"><ellipse cx="${r1(X)}" cy="${r1(Y)}" rx="${look[2]}" ry="${look[3]}" fill="${look[0]}" stroke="${INK}" stroke-width="1.5"/>`
            + `<circle cx="${r1(X + look[2] + 1.6)}" cy="${r1(Y)}" r="2.8" fill="${look[1]}" stroke="${INK}" stroke-width="1.2"/></g>`);
    }

    /** Dark canvas pulled over goods (black market). */
    tarp(x, y, w, h, color = '#4a4a52') {
        const outline = [[x, y + 0.2], [x + w * 0.5, y - 0.1], [x + w, y + 0.25], [x + w - 0.1, y + h], [x + w * 0.45, y + h + 0.15], [x + 0.1, y + h - 0.1]].map((point) => this.p(point));
        return this.add(this.pen.shape(outline, color, { width: 2.4, amount: 0.6 })
            + this.pen.paint(outline, '#000000', Math.round(w * h), { length: 10, angle: 0.6, spread: 0.3, opacity: 0.25 })
            + this.pen.line([this.p([x + 0.2, y + 0.3]), this.p([x + w - 0.2, y + h - 0.2])], { width: 1.4, amount: 0.6, stroke: '#2a2a30' }));
    }

    /** Crate full of produce in the given colour. */
    produce(x, y, color) {
        const [X, Y] = this.p([x, y]);
        const S = 0.9 * PX;
        const fruit = grid(0, 0, 1, 1, 0.34).map(([u, v]) => `<circle cx="${r1(X + u * S)}" cy="${r1(Y + v * S)}" r="${r1(S * 0.15)}" fill="${color}" stroke="${INK}" stroke-width="0.8"/>`).join('');
        return this.add(this.pen.shape(rect(X, Y, S, S), WOOD.light, { width: 2, amount: 0.2 }) + fruit);
    }

    /** Vine rows on posts (wine, hops). */
    vines(x, y, w, h, fruit = null) {
        const rows = Math.max(2, Math.round(h / 1.4));
        return this.add(Array.from({ length: rows }, (_, i) => {
            const vy = y + ((i + 0.5) * h) / rows;
            const count = Math.max(2, Math.round(w / 1.6));
            const posts = Array.from({ length: count }, (_, k) => this.p([x + (k * w) / (count - 1), vy]));
            const leaves = posts.slice(0, -1).map(([px, py], k) => `<ellipse cx="${r1(px + (posts[k + 1][0] - px) / 2)}" cy="${r1(py)}" rx="${r1((posts[k + 1][0] - px) * 0.45)}" ry="4.5" fill="${LEAF.mid}" stroke="${LEAF.ink}" stroke-width="1.2"/>`
                + (fruit ? `<circle cx="${r1(px + (posts[k + 1][0] - px) * 0.35)}" cy="${r1(py + 2)}" r="2.6" fill="${fruit}" stroke="${INK}" stroke-width="0.8"/>` : '')).join('');
            return leaves + posts.map(([px, py]) => `<circle cx="${r1(px)}" cy="${r1(py)}" r="2.6" fill="${WOOD.light}" stroke="${INK}" stroke-width="1.3"/>`).join('');
        }).join(''));
    }

    /** Statue on a square plinth. */
    statue(cx, cy, s = 1.4) {
        const [X, Y] = this.p([cx, cy]);
        const S = s * PX;
        return this.add(this.pen.shape(rect(X - S / 2, Y - S / 2, S, S), STONE.light, { width: 2.2, amount: 0.2 })
            + `<ellipse cx="${r1(X)}" cy="${r1(Y + S * 0.05)}" rx="${r1(S * 0.36)}" ry="${r1(S * 0.14)}" fill="#9a9890" stroke="${INK}" stroke-width="1.4"/><circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(S * 0.2)}" fill="#a9a79f" stroke="${INK}" stroke-width="1.6"/>`);
    }

    /** Round dovecote with flight holes and doves. */
    dovecote(cx, cy, r = 1.6) {
        const [X, Y] = this.p([cx, cy]);
        const holes = circlePoints(X, Y, r * PX * 0.98, 12).map(([px, py]) => `<rect x="${r1(px - 1.8)}" y="${r1(py - 1.8)}" width="3.6" height="3.6" fill="#2c2622"/>`).join('');
        this.cone(cx, cy, r, 'red');
        return this.add(holes + [[0.4, -0.3], [-0.5, 0.2], [0.1, 0.6]].map(([dx, dy]) => `<ellipse cx="${r1(X + dx * PX)}" cy="${r1(Y + dy * PX)}" rx="3.2" ry="2.1" fill="#e8e8ea" stroke="${INK}" stroke-width="0.9"/>`).join(''));
    }

    /** Tray with buttons or beads. */
    tray(x, y, colors) {
        const [X, Y] = this.p([x, y]);
        const W = 1.2 * PX;
        const H = 0.8 * PX;
        const dots = grid(0, 0, 1, 1, 0.25).map(([u, v], i) => `<circle cx="${r1(X + u * W)}" cy="${r1(Y + v * H)}" r="2.2" fill="${colors[i % colors.length]}" stroke="${INK}" stroke-width="0.7"/>`).join('');
        return this.add(this.pen.shape(rect(X, Y, W, H), WOOD.mid, { width: 1.8, amount: 0.2 }) + dots);
    }

    /** Boat; angle in degrees, length in meters; frame: only keel and ribs (under construction). */
    boat(x, y, length = 5, angle = 0, frame = false) {
        const [X, Y] = this.p([x, y]);
        const L = length * PX;
        const B = L * 0.3;
        const hull = `M${r1(X - L / 2)} ${r1(Y)} Q${r1(X - L * 0.25)} ${r1(Y - B / 2)} ${r1(X + L * 0.2)} ${r1(Y - B / 2)} Q${r1(X + L * 0.45)} ${r1(Y - B * 0.3)} ${r1(X + L / 2)} ${r1(Y)} Q${r1(X + L * 0.45)} ${r1(Y + B * 0.3)} ${r1(X + L * 0.2)} ${r1(Y + B / 2)} Q${r1(X - L * 0.25)} ${r1(Y + B / 2)} ${r1(X - L / 2)} ${r1(Y)} Z`;
        const ribCount = Math.round(length * 1.4);
        const ribs = Array.from({ length: ribCount }, (_, i) => {
            const t = (i + 1) / (ribCount + 1);
            const rx = X - L / 2 + L * t;
            const half = (B / 2) * Math.sin(Math.PI * Math.min(1, t * 1.05)) * 0.9;
            return `<path d="M${r1(rx)} ${r1(Y - half)} V${r1(Y + half)}" stroke="${WOOD.dark}" stroke-width="${frame ? 2.6 : 1.2}"/>`;
        }).join('');
        const keel = `<path d="M${r1(X - L / 2)} ${r1(Y)} H${r1(X + L / 2)}" stroke="${WOOD.dark}" stroke-width="3"/>`;
        return this.add(`<g transform="rotate(${angle} ${r1(X)} ${r1(Y)})">`
            + (frame ? `<path d="${hull}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-dasharray="10 5"/>${ribs}${keel}`
                : `<path d="${hull}" fill="${WOOD.light}" stroke="${INK}" stroke-width="2.6"/>${ribs}<path d="M${r1(X - L * 0.3)} ${r1(Y)} H${r1(X + L * 0.3)}" stroke="${WOOD.mid}" stroke-width="1.4"/>`)
            + '</g>');
    }

    /** Wooden crane: square base, boom and a hanging crate. */
    crane(x, y, boom = 4) {
        const [X, Y] = this.p([x, y]);
        const B = boom * PX;
        return this.add(this.pen.shape(rect(X - 12, Y - 12, 24, 24), 'none', { width: 3, amount: 0.2, stroke: WOOD.dark })
            + this.pen.line([[X - 12, Y - 12], [X + 12, Y + 12]], { width: 2, amount: 0.1, stroke: WOOD.dark })
            + this.pen.line([[X + 12, Y - 12], [X - 12, Y + 12]], { width: 2, amount: 0.1, stroke: WOOD.dark })
            + this.pen.line([[X, Y], [X + B, Y - B * 0.35]], { width: 6, amount: 0.2 })
            + this.pen.line([[X, Y], [X + B, Y - B * 0.35]], { width: 3.4, amount: 0.2, stroke: WOOD.light })
            + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="5" fill="${WOOD.mid}" stroke="${INK}" stroke-width="1.6"/>`
            + this.pen.shape(rect(X + B - 7, Y - B * 0.35 + 4, 14, 14), WOOD.light, { width: 1.8, amount: 0.2 }));
    }

    /** Water band with a stone quay at its lower edge. */
    water(x, y, w, h) {
        const points = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map((point) => this.p(point));
        const waves = Array.from({ length: Math.round(w * h * 0.12) }, () => {
            const [X, Y] = this.p([x + this.pen.between(0.5, w - 0.5), y + this.pen.between(0.4, h - 0.6)]);
            return `<path d="M${r1(X - 6)} ${r1(Y)} q3 -3 6 0 t6 0" fill="none" stroke="${WATER_LIGHT}" stroke-width="1.6" stroke-linecap="round"/>`;
        }).join('');
        return this.floor(this.pen.fillOnly(points, WATER) + waves
            + this.pen.line([this.p([x, y + h]), this.p([x + w, y + h])], { width: 0.6 * PX, amount: 0.3, stroke: STONE.mid })
            + this.pen.line([this.p([x, y + h - 0.3]), this.p([x + w, y + h - 0.3])], { width: 2, amount: 0.3 }));
    }

    /** Wooden pier from y up into the water. */
    pier(x, y, w, length) {
        const planks = Array.from({ length: Math.round(length / 0.45) }, (_, i) => this.pen.line([this.p([x + 0.1, y - i * 0.45]), this.p([x + w - 0.1, y - i * 0.45])], { width: 1.2, amount: 0.2, stroke: WOOD.dark })).join('');
        const posts = [0, 0.5, 1].flatMap((t) => [[x - 0.1, y - length * t], [x + w + 0.1, y - length * t]]).map((point) => {
            const [X, Y] = this.p(point);
            return `<rect x="${r1(X - 3)}" y="${r1(Y - 3)}" width="6" height="6" fill="${WOOD.light}" stroke="${INK}" stroke-width="1.6"/>`;
        }).join('');
        return this.add(this.pen.shape(this.box(x, y - length, w, length), WOOD.mid, { width: 2.6, amount: 0.4 }) + planks + posts);
    }

    /** Tiered oval (arena, amphitheatre) with a sand floor; depth: width of the stands in meters. */
    tiers(cx, cy, rx, ry, depth, { rows = 4, floor = GROUND.sand[0], spokes = 24 } = {}) {
        const [X, Y] = this.p([cx, cy]);
        const ellipse = (sx, sy, count = 56) => Array.from({ length: count }, (_, i) => [X + sx * PX * Math.cos((i / count) * Math.PI * 2), Y + sy * PX * Math.sin((i / count) * Math.PI * 2)]);
        const parts = [this.pen.shape(ellipse(rx, ry), STONE.mid, { amount: 0.8 })];
        for (let i = 1; i < rows; ++i) {
            const d = (i * depth) / rows;
            parts.push(this.pen.shape(ellipse(rx - d, ry - d), i % 2 === 0 ? STONE.light : STONE.top, { width: 1.6, amount: 0.4 }));
        }
        const inner = ellipse(rx - depth, ry - depth);
        parts.push(this.pen.shape(inner, floor, { width: 3, amount: 0.6 }));
        parts.push(this.pen.paint(inner, GROUND.sand[1], Math.round(rx * ry * 0.5), { length: 10, angle: 0.3, spread: 1.4, opacity: 0.4 }));
        parts.push(Array.from({ length: spokes }, (_, i) => {
            const a = (i / spokes) * Math.PI * 2;
            return this.pen.line([[X + (rx - depth) * PX * Math.cos(a), Y + (ry - depth) * PX * Math.sin(a)], [X + (rx - 0.2) * PX * Math.cos(a), Y + (ry - 0.2) * PX * Math.sin(a)]], { width: 1.5, amount: 0.2, stroke: STONE.dark });
        }).join(''));
        return this.add(parts.join(''));
    }

    /** Stone wall as a thick band along the points. */
    wall(points, { closed = false, thick = 0.7 } = {}) {
        const d = points.map((point) => this.p(point));
        const line = closed ? [...d, d[0]] : d;
        return this.add(this.pen.line(line, { width: thick * PX + 5, amount: 0.4, stroke: INK })
            + this.pen.line(line, { width: thick * PX, amount: 0.4, stroke: STONE.mid })
            + this.pen.line(line, { width: 1.4, amount: 0.8, stroke: STONE.top, opacity: 0.8 }));
    }

    /** Low hedge along the points. */
    hedge(points, r = 0.55) {
        const crowns = [];
        for (let i = 0; i < points.length - 1; ++i) {
            const [ax, ay] = points[i];
            const [bx, by] = points[i + 1];
            const count = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / (r * 1.4)));
            for (let k = 0; k <= count; ++k) crowns.push([ax + ((bx - ax) * k) / count, ay + ((by - ay) * k) / count, r * this.pen.between(0.9, 1.1)]);
        }
        return this.trees(crowns);
    }

    bench(x, y, w = 1.8, vertical = false) {
        const [bw, bh] = vertical ? [0.5, w] : [w, 0.5];
        return this.add(this.pen.shape(this.box(x, y, bw, bh), WOOD.mid, { width: 2, amount: 0.2 })
            + this.pen.line(vertical ? [this.p([x + bw / 2, y + 0.1]), this.p([x + bw / 2, y + bh - 0.1])] : [this.p([x + 0.1, y + bh / 2]), this.p([x + bw - 0.1, y + bh / 2])], { width: 1.2, amount: 0.1, stroke: WOOD.dark }));
    }

    /** Round table with stools; cloth: colour of a table cloth or null. */
    table(cx, cy, { cloth = null, stools = 4, r = 0.6 } = {}) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        const seats = circlePoints(X, Y, R + 6, stools, 0.4).map(([px, py]) => `<circle cx="${r1(px)}" cy="${r1(py)}" r="3.4" fill="${WOOD.mid}" stroke="${INK}" stroke-width="1.4"/>`).join('');
        return this.add(seats + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R)}" fill="${cloth ?? WOOD.light}" stroke="${INK}" stroke-width="2.2"/>`
            + `<circle cx="${r1(X - R * 0.2)}" cy="${r1(Y - R * 0.2)}" r="${r1(R * 0.25)}" fill="#ffffff" opacity="0.35"/>`);
    }

    /** Long table with benches on both sides. */
    longTable(x, y, w) {
        return this.bench(x, y, w).add(this.pen.shape(this.box(x, y + 0.6, w, 0.8), WOOD.light, { width: 2.2, amount: 0.2 })).bench(x, y + 1.5, w);
    }

    lanterns(list, glow = '#ffd36b') {
        return this.add(list.map(([x, y]) => {
            const [X, Y] = this.p([x, y]);
            return `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(0.55 * PX)}" fill="${glow}" opacity="0.28"/>`
                + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(0.22 * PX)}" fill="${glow}" stroke="${INK}" stroke-width="1.4"/>`;
        }).join(''));
    }

    /** Drying rack: two posts, a line and hanging sheets in the given colours. */
    rack(x, y, w, colors, sheet = 0.55) {
        const [ax, ay] = this.p([x, y]);
        const [bx] = this.p([x + w, y]);
        const count = colors.length;
        const sheets = colors.map((color, i) => {
            const sx = x + ((i + 0.5) * w) / count - sheet / 2;
            return this.pen.shape(this.box(sx, y - 0.1, sheet, 0.9), color, { width: 1.6, amount: 0.3 });
        }).join('');
        return this.add(this.pen.line([[ax, ay], [bx, ay]], { width: 1.8, amount: 0.2 }) + sheets
            + [ax, bx].map((px) => `<circle cx="${r1(px)}" cy="${r1(ay)}" r="3.2" fill="${WOOD.mid}" stroke="${INK}" stroke-width="1.6"/>`).join(''));
    }

    /** Pole with a pennant; the pennant points to the right. */
    flagpole(x, y, color) {
        const [X, Y] = this.p([x, y]);
        return this.add(`<path d="M${r1(X)} ${r1(Y - 4)} Q${r1(X + 14)} ${r1(Y - 9)} ${r1(X + 26)} ${r1(Y - 2)} Q${r1(X + 14)} ${r1(Y + 2)} ${r1(X)} ${r1(Y + 4)} Z" fill="${color}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`
            + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="3.4" fill="${WOOD.light}" stroke="${INK}" stroke-width="1.6"/>`);
    }

    /** Ring of stones with fire inside. */
    firepit(cx, cy, r = 0.9) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        const stones = circlePoints(X, Y, R, 9).map(([px, py]) => `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(R * 0.24)}" fill="${STONE.mid}" stroke="${INK}" stroke-width="1.4"/>`).join('');
        return this.add(`<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.8)}" fill="#3b3632"/>${stones}`
            + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.5)}" fill="#ff8a2a"/><circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.25)}" fill="#ffd36b"/>`);
    }

    /** Well or fountain: stone ring with water. */
    well(cx, cy, r = 1, { column = false } = {}) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        return this.add(this.pen.shape(circlePoints(X, Y, R, 20), STONE.top, { width: 2.8, amount: 0.3 })
            + this.pen.shape(circlePoints(X, Y, R * 0.68, 16), WATER, { width: 1.8, amount: 0.2 })
            + (column ? this.pen.shape(circlePoints(X, Y, R * 0.22, 10), STONE.light, { width: 1.8, amount: 0.1 }) : this.pen.line([[X - R, Y], [X + R, Y]], { width: 2.6, amount: 0.1, stroke: WOOD.dark })));
    }

    /** Horse seen from above; angle in degrees (0: head to the right). */
    horse(x, y, angle = 0, coat = '#8a5a3a') {
        const [X, Y] = this.p([x, y]);
        const L = PX;
        const dark = blend(coat, '#000000', 0.45);
        // Barrel body, a neck that narrows to a long head with two ears, a dark mane and a bushy tail.
        const body = `M${r1(X - L * 0.95)} ${r1(Y)} C${r1(X - L * 0.95)} ${r1(Y - L * 0.5)} ${r1(X + L * 0.6)} ${r1(Y - L * 0.52)} ${r1(X + L * 0.75)} ${r1(Y - L * 0.22)} L${r1(X + L * 1.25)} ${r1(Y - L * 0.16)} Q${r1(X + L * 1.75)} ${r1(Y - L * 0.16)} ${r1(X + L * 1.75)} ${r1(Y)} Q${r1(X + L * 1.75)} ${r1(Y + L * 0.16)} ${r1(X + L * 1.25)} ${r1(Y + L * 0.16)} L${r1(X + L * 0.75)} ${r1(Y + L * 0.22)} C${r1(X + L * 0.6)} ${r1(Y + L * 0.52)} ${r1(X - L * 0.95)} ${r1(Y + L * 0.5)} ${r1(X - L * 0.95)} ${r1(Y)} Z`;
        return this.add(`<g transform="rotate(${angle} ${r1(X)} ${r1(Y)})">`
            + `<path d="M${r1(X - L * 0.9)} ${r1(Y - 2)} Q${r1(X - L * 1.5)} ${r1(Y - 4)} ${r1(X - L * 1.65)} ${r1(Y + 2)} Q${r1(X - L * 1.4)} ${r1(Y + 4)} ${r1(X - L * 0.9)} ${r1(Y + 2)} Z" fill="${dark}" stroke="${INK}" stroke-width="1.4"/>`
            + `<path d="M${r1(X + L * 1.05)} ${r1(Y - L * 0.16)} l3 -4.5 l2 4 M${r1(X + L * 1.05)} ${r1(Y + L * 0.16)} l3 4.5 l2 -4" fill="${coat}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`
            + `<path d="${body}" fill="${coat}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
            + `<ellipse cx="${r1(X - L * 0.2)}" cy="${r1(Y - L * 0.14)}" rx="${r1(L * 0.5)}" ry="${r1(L * 0.13)}" fill="#ffffff" opacity="0.18"/>`
            + `<path d="M${r1(X + L * 0.35)} ${r1(Y)} L${r1(X + L * 1.2)} ${r1(Y)}" stroke="${dark}" stroke-width="3" stroke-linecap="round"/></g>`);
    }

    /** Open cart with two wheels and shafts; angle in degrees (0: shafts to the right). */
    cart(x, y, angle = 0, load = null) {
        const [X, Y] = this.p([x, y]);
        const L = PX;
        const wheels = [-1, 1].map((side) => `<rect x="${r1(X - L * 0.45)}" y="${r1(Y + side * L * 0.78 - L * 0.12)}" width="${r1(L * 0.9)}" height="${r1(L * 0.24)}" rx="2" fill="${WOOD.dark}" stroke="${INK}" stroke-width="1.6"/>`).join('');
        const shafts = [-0.4, 0.4].map((side) => `<path d="M${r1(X + L * 1.1)} ${r1(Y + side * L)} L${r1(X + L * 2.4)} ${r1(Y + side * L * 0.8)}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M${r1(X + L * 1.1)} ${r1(Y + side * L)} L${r1(X + L * 2.4)} ${r1(Y + side * L * 0.8)}" stroke="${WOOD.light}" stroke-width="1.6" stroke-linecap="round"/>`).join('');
        const cargo = {
            sacks: [[-0.5, -0.3], [0.3, 0.2], [-0.3, 0.35], [0.5, -0.35]].map(([dx, dy]) => `<ellipse cx="${r1(X + dx * L)}" cy="${r1(Y + dy * L)}" rx="${r1(L * 0.38)}" ry="${r1(L * 0.28)}" fill="#e6d8b5" stroke="${INK}" stroke-width="1.4"/>`).join(''),
            barrels: [[-0.55, 0], [0.4, 0]].map(([dx, dy]) => `<circle cx="${r1(X + dx * L)}" cy="${r1(Y + dy * L)}" r="${r1(L * 0.42)}" fill="${WOOD.mid}" stroke="${INK}" stroke-width="1.6"/>`).join(''),
            hay: `<ellipse cx="${r1(X)}" cy="${r1(Y)}" rx="${r1(L * 0.95)}" ry="${r1(L * 0.55)}" fill="${PALETTE_STRAW}" stroke="${INK}" stroke-width="1.6"/>`,
        }[load] ?? Array.from({ length: 4 }, (_, i) => `<path d="M${r1(X - L + 4 + i * L * 0.5)} ${r1(Y - L * 0.6)} V${r1(Y + L * 0.6)}" stroke="${WOOD.dark}" stroke-width="1.2"/>`).join('');
        return this.add(`<g transform="rotate(${angle} ${r1(X)} ${r1(Y)})">${wheels}${shafts}`
            + this.pen.shape(rect(X - L * 1.15, Y - L * 0.68, L * 2.3, L * 1.36), WOOD.light, { width: 2.4, amount: 0.3 })
            + `${cargo}</g>`);
    }

    /** Coach with a closed roof and four wheels; angle in degrees. */
    coach(x, y, angle = 0, color = '#7b3b35') {
        const [X, Y] = this.p([x, y]);
        const L = PX;
        const wheels = [[-0.85, -1], [-0.85, 1], [0.75, -1], [0.75, 1]].map(([dx, side]) => `<rect x="${r1(X + dx * L - L * 0.4)}" y="${r1(Y + side * L * 0.78 - L * 0.12)}" width="${r1(L * 0.8)}" height="${r1(L * 0.24)}" rx="2" fill="${WOOD.dark}" stroke="${INK}" stroke-width="1.6"/>`).join('');
        const shaft = `<path d="M${r1(X + L * 1.4)} ${r1(Y)} L${r1(X + L * 2.9)} ${r1(Y)}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
        return this.add(`<g transform="rotate(${angle} ${r1(X)} ${r1(Y)})">${wheels}${shaft}`
            + this.pen.shape(rect(X - L * 1.45, Y - L * 0.72, L * 2.9, L * 1.44), color, { width: 2.4, amount: 0.3 })
            + this.pen.shape(rect(X - L * 1.1, Y - L * 0.5, L * 1.9, L * 1.0), blend(color, '#ffffff', 0.25), { width: 1.6, amount: 0.2 })
            + this.pen.shape(rect(X + L * 0.9, Y - L * 0.6, L * 0.5, L * 1.2), WOOD.mid, { width: 1.6, amount: 0.2 })
            + '</g>');
    }

    /** Training dummy: cross beam and a straw head. */
    dummy(x, y) {
        const [X, Y] = this.p([x, y]);
        return this.add(this.pen.line([[X - 9, Y], [X + 9, Y]], { width: 5, amount: 0.2 })
            + this.pen.line([[X - 8, Y], [X + 8, Y]], { width: 2.6, stroke: WOOD.light, amount: 0.2 })
            + `<ellipse cx="${r1(X)}" cy="${r1(Y)}" rx="5.5" ry="4.4" fill="#d9bf8a" stroke="${INK}" stroke-width="1.8"/>`);
    }

    /** Armour stand: breast plate on a post with shoulder pieces and a helmet. */
    armour(x, y) {
        const [X, Y] = this.p([x, y]);
        return this.add(`<ellipse cx="${r1(X - 8)}" cy="${r1(Y - 2)}" rx="4" ry="3.4" fill="${STEEL}" stroke="${INK}" stroke-width="1.6"/>`
            + `<ellipse cx="${r1(X + 8)}" cy="${r1(Y - 2)}" rx="4" ry="3.4" fill="${STEEL}" stroke="${INK}" stroke-width="1.6"/>`
            + `<path d="M${r1(X - 7)} ${r1(Y - 5)} H${r1(X + 7)} L${r1(X + 5)} ${r1(Y + 7)} Q${r1(X)} ${r1(Y + 10)} ${r1(X - 5)} ${r1(Y + 7)} Z" fill="${STEEL}" stroke="${INK}" stroke-width="2"/>`
            + `<path d="M${r1(X)} ${r1(Y - 4)} V${r1(Y + 7)}" stroke="#7b828a" stroke-width="1.4"/>`
            + `<circle cx="${r1(X)}" cy="${r1(Y - 6)}" r="3.8" fill="#c3c9cf" stroke="${INK}" stroke-width="1.6"/>`);
    }

    /** Weapon rack: a beam with spears and swords. */
    weaponRack(x, y, w = 2.4) {
        const [X, Y] = this.p([x, y]);
        const W = w * PX;
        const weapons = Array.from({ length: Math.round(w * 2.5) }, (_, i) => {
            const wx = X + 4 + (i * (W - 8)) / Math.max(1, Math.round(w * 2.5) - 1);
            return `<path d="M${r1(wx)} ${r1(Y - 9)} V${r1(Y + 9)}" stroke="${i % 2 === 0 ? WOOD.dark : '#6d7278'}" stroke-width="2.2" stroke-linecap="round"/>`
                + `<path d="M${r1(wx - 2.2)} ${r1(Y - 8)} L${r1(wx)} ${r1(Y - 13)} L${r1(wx + 2.2)} ${r1(Y - 8)} Z" fill="${STEEL}" stroke="${INK}" stroke-width="1"/>`;
        }).join('');
        return this.add(weapons + this.pen.shape(rect(X, Y - 2.5, W, 5), WOOD.mid, { width: 1.8, amount: 0.2 }));
    }

    /** Round shields leaning on a wall. */
    shields(list) {
        return this.add(list.map(([x, y], i) => {
            const [X, Y] = this.p([x, y]);
            const color = CLOTH[i % CLOTH.length];
            return `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(0.42 * PX)}" fill="${color}" stroke="${INK}" stroke-width="2"/>`
                + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="2.4" fill="${STEEL}" stroke="${INK}" stroke-width="1"/>`;
        }).join(''));
    }

    target(cx, cy, r = 0.7) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        return this.add(this.pen.shape(rect(X - R * 1.3, Y - R * 0.25, R * 2.6, R * 0.5), WOOD.mid, { width: 1.6, amount: 0.2 })
            + [[1, '#f1ead8'], [0.72, '#b0413e'], [0.46, '#f1ead8'], [0.22, GOLD]].map(([share, fill]) => `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * share)}" fill="${fill}" stroke="${INK}" stroke-width="${share === 1 ? 2.2 : 1}"/>`).join(''));
    }

    anvil(cx, cy) {
        const [X, Y] = this.p([cx, cy]);
        return this.add(`<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(0.55 * PX)}" fill="${WOOD.mid}" stroke="${INK}" stroke-width="2"/>`
            + `<path d="M${r1(X - 9)} ${r1(Y - 4)} H${r1(X + 6)} L${r1(X + 13)} ${r1(Y)} L${r1(X + 6)} ${r1(Y + 4)} H${r1(X - 9)} Z" fill="${IRON}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M${r1(X - 7)} ${r1(Y - 2)} H${r1(X + 4)}" stroke="#8d8a86" stroke-width="1.4"/>`);
    }

    /** Open forge: stone hearth with glowing coals and a bellows. */
    forge(x, y, w = 2, h = 1.6) {
        const [X, Y] = this.p([x, y]);
        const W = w * PX;
        const H = h * PX;
        return this.add(this.pen.shape(rect(X, Y, W, H), STONE.mid, { width: 2.6, amount: 0.4 })
            + this.pen.shape(rect(X + W * 0.2, Y + H * 0.22, W * 0.6, H * 0.56), '#3b3632', { width: 1.8, amount: 0.2 })
            + `<ellipse cx="${r1(X + W / 2)}" cy="${r1(Y + H / 2)}" rx="${r1(W * 0.22)}" ry="${r1(H * 0.18)}" fill="#ff7a1a"/>`
            + `<ellipse cx="${r1(X + W / 2)}" cy="${r1(Y + H / 2)}" rx="${r1(W * 0.1)}" ry="${r1(H * 0.08)}" fill="#ffd36b"/>`
            + `<path d="M${r1(X + W)} ${r1(Y + H * 0.3)} l${r1(W * 0.45)} ${r1(-H * 0.12)} l0 ${r1(H * 0.6)} Z" fill="${WOOD.dark}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`);
    }

    grindstone(cx, cy) {
        const [X, Y] = this.p([cx, cy]);
        return this.add(this.pen.shape(rect(X - 10, Y - 7, 20, 14), WOOD.mid, { width: 1.8, amount: 0.2 })
            + `<rect x="${r1(X - 3)}" y="${r1(Y - 9)}" width="6" height="18" rx="2" fill="${STONE.mid}" stroke="${INK}" stroke-width="1.8"/>`
            + `<path d="M${r1(X - 12)} ${r1(Y)} H${r1(X + 12)}" stroke="${IRON}" stroke-width="1.8"/>`);
    }

    graves(x, y, columns, rows, { dx = 1.6, dy = 2.4, kind = 'mixed' } = {}) {
        const parts = [];
        for (let row = 0; row < rows; ++row) {
            for (let col = 0; col < columns; ++col) {
                const gx = x + col * dx + this.pen.jitter(0.12);
                const gy = y + row * dy + this.pen.jitter(0.1);
                const choice = kind === 'mixed' ? (col * 7 + row * 3) % 4 : { slab: 0, cross: 1, mound: 2 }[kind];
                parts.push(this.grave(gx, gy, choice));
            }
        }
        return this.add(parts.join(''));
    }

    grave(x, y, choice) {
        const [X, Y] = this.p([x, y]);
        if (choice === 1) {
            return this.pen.shape(rect(X - 2.2, Y - 8, 4.4, 15), STONE.top, { width: 1.6, amount: 0.1 })
                + this.pen.shape(rect(X - 6, Y - 4.5, 12, 4.2), STONE.top, { width: 1.6, amount: 0.1 });
        }
        if (choice === 2) {
            return `<ellipse cx="${r1(X)}" cy="${r1(Y + 4)}" rx="5.5" ry="10" fill="${EARTH.mid}" stroke="${INK}" stroke-width="1.6"/>`
                + this.pen.shape(rect(X - 5.5, Y - 9, 11, 4), STONE.light, { width: 1.6, amount: 0.1 });
        }
        return this.pen.shape(rect(X - 5, Y - 9, 10, 17), choice === 3 ? '#b3b0a8' : STONE.light, { width: 1.8, amount: 0.3 })
            + this.pen.line([[X - 2.5, Y - 5], [X + 2.5, Y - 5]], { width: 1.2, amount: 0.1, stroke: STONE.dark });
    }

    /** Glowing rune circle on the ground. */
    runes(cx, cy, r) {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        const marks = circlePoints(X, Y, R * 0.86, 10).map(([px, py], i) => `<path d="M${r1(px - 2)} ${r1(py - 2)} l4 ${i % 2 === 0 ? 4 : 0} m-4 0 l4 -4" stroke="#7a5cc4" stroke-width="1.4" fill="none"/>`).join('');
        return this.floor(`<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R)}" fill="#cfc6ea" opacity="0.5"/>`
            + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R)}" fill="none" stroke="#7a5cc4" stroke-width="2.2"/>`
            + `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R * 0.72)}" fill="none" stroke="#7a5cc4" stroke-width="1.6"/>`
            + `<path d="${starPath(X, Y, R * 0.7, R * 0.28, 5)}" fill="none" stroke="#7a5cc4" stroke-width="1.6"/>`
            + marks);
    }

    crystal(cx, cy, s = 0.8, color = '#9fe3f0') {
        const [X, Y] = this.p([cx, cy]);
        const S = s * PX;
        return this.add(`<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(S * 1.1)}" fill="${color}" opacity="0.3"/>`
            + `<path d="M${r1(X)} ${r1(Y - S)} L${r1(X + S * 0.55)} ${r1(Y - S * 0.2)} L${r1(X + S * 0.3)} ${r1(Y + S * 0.7)} L${r1(X - S * 0.35)} ${r1(Y + S * 0.65)} L${r1(X - S * 0.55)} ${r1(Y - S * 0.15)} Z" fill="${color}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`
            + `<path d="M${r1(X)} ${r1(Y - S)} L${r1(X - 1)} ${r1(Y + S * 0.65)}" stroke="#ffffff" stroke-width="1.2" opacity="0.8"/>`);
    }

    /** Pole with a striped bar (barber) sticking out of the wall at the eave y. */
    barberPole(x, y) {
        const [X, Y] = this.p([x, y]);
        const L = 1.5 * PX;
        const clip = this.pen.id('b');
        this.pen.defs.push(`<clipPath id="${clip}"><rect x="${r1(X - 3.5)}" y="${r1(Y)}" width="7" height="${r1(L)}" rx="3"/></clipPath>`);
        const stripes = Array.from({ length: 6 }, (_, i) => `<path d="M${r1(X - 5)} ${r1(Y + i * 5)} l10 6" stroke="#c0392b" stroke-width="2.6"/>`).join('');
        return this.add(`<rect x="${r1(X - 3.5)}" y="${r1(Y)}" width="7" height="${r1(L)}" rx="3" fill="#f6f1e6"/>`
            + `<g clip-path="url(#${clip})">${stripes}</g>`
            + `<rect x="${r1(X - 3.5)}" y="${r1(Y)}" width="7" height="${r1(L)}" rx="3" fill="none" stroke="${INK}" stroke-width="1.8"/>`
            + `<circle cx="${r1(X)}" cy="${r1(Y + L)}" r="3.2" fill="${GOLD}" stroke="${INK}" stroke-width="1.4"/>`);
    }

    /** Animal cage or bird cage: a round wire cage. */
    cage(cx, cy, r = 0.5, bird = '#e0b44c') {
        const [X, Y] = this.p([cx, cy]);
        const R = r * PX;
        const bars = [-0.5, 0, 0.5].map((t) => `<path d="M${r1(X + t * R)} ${r1(Y - R * Math.sqrt(1 - t * t))} V${r1(Y + R * Math.sqrt(1 - t * t))}" stroke="${IRON}" stroke-width="1.1"/>`).join('');
        return this.add(`<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(R)}" fill="#e9e2cf" stroke="${INK}" stroke-width="1.8"/>`
            + `<ellipse cx="${r1(X - 1)}" cy="${r1(Y + 1)}" rx="${r1(R * 0.32)}" ry="${r1(R * 0.22)}" fill="${bird}" stroke="${INK}" stroke-width="0.9"/>`
            + bars);
    }

    /** Small dog lying down; angle in degrees. */
    dog(x, y, angle = 0, coat = '#b0844f') {
        const [X, Y] = this.p([x, y]);
        return this.add(`<g transform="rotate(${angle} ${r1(X)} ${r1(Y)})">`
            + `<path d="M${r1(X - 8)} ${r1(Y)} q-4 2 -6 -1" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
            + `<ellipse cx="${r1(X)}" cy="${r1(Y)}" rx="8" ry="4.4" fill="${coat}" stroke="${INK}" stroke-width="1.6"/>`
            + `<circle cx="${r1(X + 8.5)}" cy="${r1(Y)}" r="3.6" fill="${coat}" stroke="${INK}" stroke-width="1.5"/>`
            + `<path d="M${r1(X + 7)} ${r1(Y - 3)} l2 -2 M${r1(X + 7)} ${r1(Y + 3)} l2 2" stroke="${INK}" stroke-width="1.6"/></g>`);
    }
}

const PALETTE_STRAW = '#e2c27a';

// Sign icons: (cx, cy, s) -> SVG; s is about half the icon size in pixels.

function starPath(cx, cy, outer, inner, count) {
    return `${Array.from({ length: count * 2 }, (_, i) => {
        const r = i % 2 === 0 ? outer : inner;
        const a = -Math.PI / 2 + (i * Math.PI) / count;
        return `${i === 0 ? 'M' : 'L'}${r1(cx + r * Math.cos(a))} ${r1(cy + r * Math.sin(a))}`;
    }).join(' ')} Z`;
}

const ICON = {
    mug: (x, y, s) => `<path d="M${r1(x + s * 0.5)} ${r1(y - s * 0.4)} h${r1(s * 0.5)} v${r1(s * 0.8)} h${r1(-s * 0.5)}" fill="none" stroke="${INK}" stroke-width="1.6"/>`
        + `<rect x="${r1(x - s * 0.7)}" y="${r1(y - s * 0.8)}" width="${r1(s * 1.2)}" height="${r1(s * 1.6)}" fill="#e8b84a" stroke="${INK}" stroke-width="1.4"/>`
        + `<rect x="${r1(x - s * 0.8)}" y="${r1(y - s * 1)}" width="${r1(s * 1.4)}" height="${r1(s * 0.45)}" rx="2" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>`,
    pretzel: (x, y, s) => `<path d="M${r1(x - s * 0.6)} ${r1(y + s * 0.6)} C${r1(x - s * 1.4)} ${r1(y - s * 0.3)} ${r1(x - s * 0.5)} ${r1(y - s * 1.2)} ${r1(x)} ${r1(y - s * 0.2)} C${r1(x + s * 0.5)} ${r1(y - s * 1.2)} ${r1(x + s * 1.4)} ${r1(y - s * 0.3)} ${r1(x + s * 0.6)} ${r1(y + s * 0.6)} M${r1(x - s * 0.7)} ${r1(y + s * 0.8)} L${r1(x + s * 0.3)} ${r1(y - s * 0.3)} M${r1(x + s * 0.7)} ${r1(y + s * 0.8)} L${r1(x - s * 0.3)} ${r1(y - s * 0.3)}" fill="none" stroke="#8a4f22" stroke-width="2.6" stroke-linecap="round"/>`,
    anvil: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y - s * 0.5)} H${r1(x + s * 0.5)} L${r1(x + s * 1.1)} ${r1(y - s * 0.2)} L${r1(x + s * 0.4)} ${r1(y + s * 0.1)} L${r1(x + s * 0.4)} ${r1(y + s * 0.8)} H${r1(x - s * 0.6)} L${r1(x - s * 0.5)} ${r1(y + s * 0.1)} Z" fill="${IRON}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`,
    horseshoe: (x, y, s) => `<path d="M${r1(x - s * 0.7)} ${r1(y + s * 0.9)} V${r1(y - s * 0.1)} A${r1(s * 0.7)} ${r1(s * 0.7)} 0 0 1 ${r1(x + s * 0.7)} ${r1(y - s * 0.1)} V${r1(y + s * 0.9)}" fill="none" stroke="${IRON}" stroke-width="3"/>`,
    scissors: (x, y, s) => `<path d="M${r1(x - s * 0.9)} ${r1(y - s * 0.8)} L${r1(x + s * 0.5)} ${r1(y + s * 0.5)} M${r1(x + s * 0.9)} ${r1(y - s * 0.8)} L${r1(x - s * 0.5)} ${r1(y + s * 0.5)}" stroke="${IRON}" stroke-width="1.8" stroke-linecap="round"/>`
        + `<circle cx="${r1(x - s * 0.6)}" cy="${r1(y + s * 0.75)}" r="${r1(s * 0.32)}" fill="none" stroke="#b0413e" stroke-width="1.6"/><circle cx="${r1(x + s * 0.6)}" cy="${r1(y + s * 0.75)}" r="${r1(s * 0.32)}" fill="none" stroke="#b0413e" stroke-width="1.6"/>`,
    gem: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y - s * 0.3)} L${r1(x - s * 0.5)} ${r1(y - s * 0.9)} H${r1(x + s * 0.5)} L${r1(x + s)} ${r1(y - s * 0.3)} L${r1(x)} ${r1(y + s)} Z" fill="#7fd0e8" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`
        + `<path d="M${r1(x - s)} ${r1(y - s * 0.3)} H${r1(x + s)} M${r1(x - s * 0.3)} ${r1(y - s * 0.3)} L${r1(x)} ${r1(y + s)} L${r1(x + s * 0.3)} ${r1(y - s * 0.3)}" fill="none" stroke="#2c6f86" stroke-width="1"/>`,
    coin: (x, y, s) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(s)}" fill="${GOLD}" stroke="${INK}" stroke-width="1.4"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(s * 0.6)}" fill="none" stroke="#9a7422" stroke-width="1.2"/>`,
    book: (x, y, s) => `<path d="M${r1(x)} ${r1(y - s * 0.7)} L${r1(x - s * 1.1)} ${r1(y - s * 0.9)} V${r1(y + s * 0.8)} L${r1(x)} ${r1(y + s)} L${r1(x + s * 1.1)} ${r1(y + s * 0.8)} V${r1(y - s * 0.9)} Z" fill="#f4ecd8" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M${r1(x)} ${r1(y - s * 0.7)} V${r1(y + s)}" stroke="#8a2f2f" stroke-width="1.6"/>`,
    bow: (x, y, s) => `<path d="M${r1(x - s * 0.4)} ${r1(y - s)} Q${r1(x + s * 0.9)} ${r1(y)} ${r1(x - s * 0.4)} ${r1(y + s)}" fill="none" stroke="#8a4f22" stroke-width="2.2"/><path d="M${r1(x - s * 0.4)} ${r1(y - s)} V${r1(y + s)} M${r1(x - s)} ${r1(y)} H${r1(x + s)}" stroke="${INK}" stroke-width="1.1"/><path d="M${r1(x + s)} ${r1(y)} l-3 -2.5 v5 Z" fill="${INK}"/>`,
    letter: (x, y, s) => `<rect x="${r1(x - s)}" y="${r1(y - s * 0.7)}" width="${r1(s * 2)}" height="${r1(s * 1.4)}" fill="#f8f3e6" stroke="${INK}" stroke-width="1.4"/><path d="M${r1(x - s)} ${r1(y - s * 0.7)} L${r1(x)} ${r1(y + s * 0.1)} L${r1(x + s)} ${r1(y - s * 0.7)}" fill="none" stroke="${INK}" stroke-width="1.2"/><circle cx="${r1(x)}" cy="${r1(y + s * 0.15)}" r="2" fill="#b0413e"/>`,
    wheel: (x, y, s) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(s)}" fill="none" stroke="${WOOD.dark}" stroke-width="2.2"/>${circlePoints(x, y, s, 6).map(([px, py]) => `<path d="M${r1(x)} ${r1(y)} L${r1(px)} ${r1(py)}" stroke="${WOOD.dark}" stroke-width="1.3"/>`).join('')}<circle cx="${r1(x)}" cy="${r1(y)}" r="2" fill="${INK}"/>`,
    shield: (x, y, s) => `<path d="M${r1(x - s * 0.9)} ${r1(y - s)} H${r1(x + s * 0.9)} V${r1(y)} Q${r1(x + s * 0.9)} ${r1(y + s * 0.8)} ${r1(x)} ${r1(y + s * 1.1)} Q${r1(x - s * 0.9)} ${r1(y + s * 0.8)} ${r1(x - s * 0.9)} ${r1(y)} Z" fill="${STEEL}" stroke="${INK}" stroke-width="1.4"/><path d="M${r1(x)} ${r1(y - s)} V${r1(y + s * 1.1)} M${r1(x - s * 0.9)} ${r1(y - s * 0.2)} H${r1(x + s * 0.9)}" stroke="#b0413e" stroke-width="1.8"/>`,
    mask: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y - s * 0.8)} H${r1(x + s)} V${r1(y)} Q${r1(x + s)} ${r1(y + s)} ${r1(x)} ${r1(y + s)} Q${r1(x - s)} ${r1(y + s)} ${r1(x - s)} ${r1(y)} Z" fill="#f4ecd8" stroke="${INK}" stroke-width="1.4"/><circle cx="${r1(x - s * 0.4)}" cy="${r1(y - s * 0.25)}" r="1.8" fill="${INK}"/><circle cx="${r1(x + s * 0.4)}" cy="${r1(y - s * 0.25)}" r="1.8" fill="${INK}"/><path d="M${r1(x - s * 0.45)} ${r1(y + s * 0.35)} Q${r1(x)} ${r1(y + s * 0.8)} ${r1(x + s * 0.45)} ${r1(y + s * 0.35)}" fill="none" stroke="${INK}" stroke-width="1.3"/>`,
    star: (x, y, s) => `<path d="${starPath(x, y, s * 1.1, s * 0.45, 5)}" fill="#c9b6f0" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`,
    dice: (x, y, s) => `<rect x="${r1(x - s * 0.9)}" y="${r1(y - s * 0.9)}" width="${r1(s * 1.8)}" height="${r1(s * 1.8)}" rx="2.5" fill="#f8f3e6" stroke="${INK}" stroke-width="1.4"/>${[[-0.45, -0.45], [0, 0], [0.45, 0.45], [0.45, -0.45], [-0.45, 0.45]].map(([dx, dy]) => `<circle cx="${r1(x + dx * s)}" cy="${r1(y + dy * s)}" r="1.4" fill="${INK}"/>`).join('')}`,
    heart: (x, y, s) => `<path d="M${r1(x)} ${r1(y + s)} C${r1(x - s * 1.6)} ${r1(y - s * 0.1)} ${r1(x - s * 0.7)} ${r1(y - s * 1.3)} ${r1(x)} ${r1(y - s * 0.4)} C${r1(x + s * 0.7)} ${r1(y - s * 1.3)} ${r1(x + s * 1.6)} ${r1(y - s * 0.1)} ${r1(x)} ${r1(y + s)} Z" fill="#c4455a" stroke="${INK}" stroke-width="1.3"/>`,
    paw: (x, y, s) => `<ellipse cx="${r1(x)}" cy="${r1(y + s * 0.35)}" rx="${r1(s * 0.55)}" ry="${r1(s * 0.45)}" fill="${INK}"/>${[[-0.75, -0.3], [-0.28, -0.8], [0.28, -0.8], [0.75, -0.3]].map(([dx, dy]) => `<circle cx="${r1(x + dx * s)}" cy="${r1(y + dy * s)}" r="${r1(s * 0.24)}" fill="${INK}"/>`).join('')}`,
    cross: (x, y, s) => `<path d="M${r1(x - s * 0.3)} ${r1(y - s)} h${r1(s * 0.6)} v${r1(s * 0.7)} h${r1(s * 0.7)} v${r1(s * 0.6)} h${r1(-s * 0.7)} v${r1(s * 0.7)} h${r1(-s * 0.6)} v${r1(-s * 0.7)} h${r1(-s * 0.7)} v${r1(-s * 0.6)} h${r1(s * 0.7)} Z" fill="#4f9a5a" stroke="${INK}" stroke-width="1.2"/>`,
    mortar: (x, y, s) => `<path d="M${r1(x + s * 0.2)} ${r1(y + s * 0.1)} L${r1(x + s)} ${r1(y - s)}" stroke="${WOOD.dark}" stroke-width="2.4" stroke-linecap="round"/><path d="M${r1(x - s)} ${r1(y - s * 0.1)} H${r1(x + s * 0.8)} Q${r1(x + s * 0.7)} ${r1(y + s)} ${r1(x - s * 0.1)} ${r1(y + s)} Q${r1(x - s * 0.9)} ${r1(y + s)} ${r1(x - s)} ${r1(y - s * 0.1)} Z" fill="#c9c5bc" stroke="${INK}" stroke-width="1.4"/>`,
    leaf: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y + s)} Q${r1(x - s)} ${r1(y - s)} ${r1(x + s)} ${r1(y - s)} Q${r1(x + s)} ${r1(y + s)} ${r1(x - s)} ${r1(y + s)} Z" fill="${LEAF.light}" stroke="${INK}" stroke-width="1.3"/><path d="M${r1(x - s)} ${r1(y + s)} L${r1(x + s * 0.5)} ${r1(y - s * 0.5)}" stroke="${LEAF.dark}" stroke-width="1.2"/>`,
    comb: (x, y, s) => `<rect x="${r1(x - s)}" y="${r1(y - s * 0.7)}" width="${r1(s * 2)}" height="${r1(s * 0.5)}" fill="${WOOD.dark}" stroke="${INK}" stroke-width="1"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${r1(x - s * 0.85 + i * s * 0.34)} ${r1(y - s * 0.2)} v${r1(s * 1.1)}" stroke="${WOOD.dark}" stroke-width="1.4"/>`).join('')}`,
    broom: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y - s)} L${r1(x + s * 0.1)} ${r1(y + s * 0.1)}" stroke="${WOOD.dark}" stroke-width="2.2" stroke-linecap="round"/><path d="M${r1(x - s * 0.2)} ${r1(y + s * 0.3)} L${r1(x + s * 0.3)} ${r1(y - s * 0.2)} L${r1(x + s * 1.1)} ${r1(y + s)} L${r1(x + s * 0.2)} ${r1(y + s * 1.1)} Z" fill="${PALETTE_STRAW}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`,
    lute: (x, y, s) => `<path d="M${r1(x + s * 0.2)} ${r1(y - s * 0.2)} L${r1(x + s * 1.1)} ${r1(y - s * 1.1)}" stroke="${WOOD.dark}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="${r1(x - s * 0.25)}" cy="${r1(y + s * 0.25)}" rx="${r1(s * 0.75)}" ry="${r1(s * 0.62)}" fill="#c98a45" stroke="${INK}" stroke-width="1.4" transform="rotate(-45 ${r1(x - s * 0.25)} ${r1(y + s * 0.25)})"/><circle cx="${r1(x - s * 0.15)}" cy="${r1(y + s * 0.15)}" r="2" fill="${INK}"/>`,
    yarn: (x, y, s) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(s)}" fill="#c4455a" stroke="${INK}" stroke-width="1.4"/><path d="M${r1(x - s * 0.8)} ${r1(y - s * 0.3)} Q${r1(x)} ${r1(y + s * 0.4)} ${r1(x + s * 0.6)} ${r1(y - s * 0.7)} M${r1(x - s * 0.6)} ${r1(y + s * 0.5)} Q${r1(x + s * 0.2)} ${r1(y + s * 0.2)} ${r1(x + s * 0.9)} ${r1(y + s * 0.1)}" fill="none" stroke="#8a2f3f" stroke-width="1.1"/>`,
    plate: (x, y, s) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(s * 0.75)}" fill="#f8f3e6" stroke="${INK}" stroke-width="1.3"/><path d="M${r1(x - s * 1.15)} ${r1(y - s * 0.8)} V${r1(y + s * 0.8)} M${r1(x + s * 1.15)} ${r1(y - s * 0.8)} V${r1(y + s * 0.8)}" stroke="${IRON}" stroke-width="1.6" stroke-linecap="round"/>`,
    sack: (x, y, s) => `<path d="M${r1(x - s * 0.3)} ${r1(y - s)} H${r1(x + s * 0.3)} L${r1(x + s * 0.2)} ${r1(y - s * 0.6)} Q${r1(x + s)} ${r1(y - s * 0.2)} ${r1(x + s * 0.8)} ${r1(y + s)} H${r1(x - s * 0.8)} Q${r1(x - s)} ${r1(y - s * 0.2)} ${r1(x - s * 0.2)} ${r1(y - s * 0.6)} Z" fill="#e6d8b5" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`,
    barrel: (x, y, s) => `<rect x="${r1(x - s * 0.8)}" y="${r1(y - s)}" width="${r1(s * 1.6)}" height="${r1(s * 2)}" rx="${r1(s * 0.5)}" fill="#b0773f" stroke="${INK}" stroke-width="1.4"/><path d="M${r1(x - s * 0.8)} ${r1(y - s * 0.4)} H${r1(x + s * 0.8)} M${r1(x - s * 0.8)} ${r1(y + s * 0.4)} H${r1(x + s * 0.8)}" stroke="${INK}" stroke-width="1.1"/>`,
    drop: (x, y, s) => `<path d="M${r1(x)} ${r1(y - s * 1.1)} Q${r1(x + s * 0.9)} ${r1(y + s * 0.1)} ${r1(x + s * 0.6)} ${r1(y + s * 0.6)} A${r1(s * 0.75)} ${r1(s * 0.75)} 0 0 1 ${r1(x - s * 0.6)} ${r1(y + s * 0.6)} Q${r1(x - s * 0.9)} ${r1(y + s * 0.1)} ${r1(x)} ${r1(y - s * 1.1)} Z" fill="${WATER_LIGHT}" stroke="${INK}" stroke-width="1.3"/>`,
    hammer: (x, y, s) => `<path d="M${r1(x - s * 0.7)} ${r1(y + s)} L${r1(x + s * 0.3)} ${r1(y - s * 0.2)}" stroke="${WOOD.dark}" stroke-width="2.4" stroke-linecap="round"/><path d="M${r1(x - s * 0.1)} ${r1(y - s * 0.9)} L${r1(x + s * 0.5)} ${r1(y - s * 1.1)} L${r1(x + s * 1.1)} ${r1(y - s * 0.3)} L${r1(x + s * 0.6)} ${r1(y + s * 0.1)} Z" fill="${IRON}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`,
    crown: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y + s * 0.7)} V${r1(y - s * 0.6)} L${r1(x - s * 0.5)} ${r1(y)} L${r1(x)} ${r1(y - s * 0.9)} L${r1(x + s * 0.5)} ${r1(y)} L${r1(x + s)} ${r1(y - s * 0.6)} V${r1(y + s * 0.7)} Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`,
    needle: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y + s)} L${r1(x + s)} ${r1(y - s)}" stroke="${IRON}" stroke-width="1.6" stroke-linecap="round"/><path d="M${r1(x + s * 0.7)} ${r1(y - s * 0.7)} C${r1(x + s * 1.3)} ${r1(y)} ${r1(x - s * 0.2)} ${r1(y + s * 0.2)} ${r1(x - s * 0.6)} ${r1(y + s * 1)}" fill="none" stroke="#b0413e" stroke-width="1.3"/>`,
    sword: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y + s)} L${r1(x + s * 0.9)} ${r1(y - s * 0.9)}" stroke="${STEEL}" stroke-width="3" stroke-linecap="round"/><path d="M${r1(x - s)} ${r1(y + s)} L${r1(x + s * 0.9)} ${r1(y - s * 0.9)}" stroke="${INK}" stroke-width="0.8"/><path d="M${r1(x - s * 0.75)} ${r1(y + s * 0.15)} L${r1(x - s * 0.15)} ${r1(y + s * 0.75)}" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/>`,
    balls: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y - s)} H${r1(x + s)}" stroke="${IRON}" stroke-width="1.4"/>${[[-0.6, 0.1], [0.6, 0.1], [0, 0.6]].map(([dx, dy]) => `<circle cx="${r1(x + dx * s)}" cy="${r1(y + dy * s)}" r="${r1(s * 0.42)}" fill="${GOLD}" stroke="${INK}" stroke-width="1.2"/>`).join('')}`,
    helmet: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y + s * 0.8)} V${r1(y)} Q${r1(x - s)} ${r1(y - s)} ${r1(x)} ${r1(y - s)} Q${r1(x + s)} ${r1(y - s)} ${r1(x + s)} ${r1(y)} V${r1(y + s * 0.8)} Z" fill="${STEEL}" stroke="${INK}" stroke-width="1.4"/><path d="M${r1(x - s * 0.7)} ${r1(y + s * 0.05)} H${r1(x + s * 0.7)} M${r1(x)} ${r1(y + s * 0.05)} V${r1(y + s * 0.8)}" stroke="${INK}" stroke-width="1.6"/>`,
    apple: (x, y, s) => `<circle cx="${r1(x)}" cy="${r1(y + s * 0.15)}" r="${r1(s * 0.85)}" fill="#c4453a" stroke="${INK}" stroke-width="1.3"/><path d="M${r1(x)} ${r1(y - s * 0.6)} l1 -3" stroke="${WOOD.dark}" stroke-width="1.6"/><ellipse cx="${r1(x + s * 0.45)}" cy="${r1(y - s * 0.85)}" rx="3" ry="1.6" fill="${LEAF.light}" stroke="${INK}" stroke-width="0.8"/>`,
    saw: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y + s * 0.4)} L${r1(x + s * 0.6)} ${r1(y - s * 0.6)} L${r1(x + s * 0.9)} ${r1(y - s * 0.1)} L${r1(x - s * 0.7)} ${r1(y + s * 0.9)} Z" fill="${STEEL}" stroke="${INK}" stroke-width="1.2"/><rect x="${r1(x + s * 0.5)}" y="${r1(y - s * 1.05)}" width="${r1(s * 0.6)}" height="${r1(s * 0.6)}" fill="${WOOD.mid}" stroke="${INK}" stroke-width="1"/>`,
    axe: (x, y, s) => `<path d="M${r1(x - s * 0.8)} ${r1(y + s)} L${r1(x + s * 0.5)} ${r1(y - s * 0.8)}" stroke="${WOOD.dark}" stroke-width="2.4" stroke-linecap="round"/><path d="M${r1(x + s * 0.1)} ${r1(y - s * 0.9)} Q${r1(x + s * 1.2)} ${r1(y - s * 0.9)} ${r1(x + s * 1)} ${r1(y + s * 0.1)} L${r1(x + s * 0.4)} ${r1(y - s * 0.4)} Z" fill="${STEEL}" stroke="${INK}" stroke-width="1.2"/>`,
    chest: (x, y, s) => `<rect x="${r1(x - s)}" y="${r1(y - s * 0.6)}" width="${r1(s * 2)}" height="${r1(s * 1.3)}" rx="2" fill="#8b5a2b" stroke="${INK}" stroke-width="1.3"/><path d="M${r1(x - s)} ${r1(y - s * 0.1)} H${r1(x + s)}" stroke="${GOLD}" stroke-width="1.8"/><rect x="${r1(x - 1.8)}" y="${r1(y - s * 0.3)}" width="3.6" height="${r1(s * 0.5)}" fill="${GOLD}" stroke="${INK}" stroke-width="0.8"/>`,
    anchor: (x, y, s) => `<path d="M${r1(x)} ${r1(y - s * 0.7)} V${r1(y + s)} M${r1(x - s * 0.5)} ${r1(y - s * 0.35)} H${r1(x + s * 0.5)} M${r1(x - s)} ${r1(y + s * 0.2)} Q${r1(x - s * 0.8)} ${r1(y + s)} ${r1(x)} ${r1(y + s)} Q${r1(x + s * 0.8)} ${r1(y + s)} ${r1(x + s)} ${r1(y + s * 0.2)}" fill="none" stroke="#2f4f6f" stroke-width="1.8" stroke-linecap="round"/><circle cx="${r1(x)}" cy="${r1(y - s * 0.85)}" r="2" fill="none" stroke="#2f4f6f" stroke-width="1.4"/>`,
    coach: (x, y, s) => `<rect x="${r1(x - s)}" y="${r1(y - s * 0.7)}" width="${r1(s * 1.6)}" height="${r1(s * 1.1)}" rx="3" fill="#7b3b35" stroke="${INK}" stroke-width="1.3"/><circle cx="${r1(x - s * 0.6)}" cy="${r1(y + s * 0.6)}" r="${r1(s * 0.38)}" fill="${WOOD.light}" stroke="${INK}" stroke-width="1.2"/><circle cx="${r1(x + s * 0.4)}" cy="${r1(y + s * 0.6)}" r="${r1(s * 0.38)}" fill="${WOOD.light}" stroke="${INK}" stroke-width="1.2"/><path d="M${r1(x + s * 0.6)} ${r1(y)} H${r1(x + s * 1.2)}" stroke="${INK}" stroke-width="1.4"/>`,
    boot: (x, y, s) => `<path d="M${r1(x - s * 0.6)} ${r1(y - s)} H${r1(x + s * 0.1)} V${r1(y + s * 0.2)} L${r1(x + s)} ${r1(y + s * 0.5)} V${r1(y + s)} H${r1(x - s * 0.6)} Z" fill="#6e4a2e" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`,
    pot: (x, y, s) => `<path d="M${r1(x - s * 0.4)} ${r1(y - s)} H${r1(x + s * 0.4)} L${r1(x + s * 0.3)} ${r1(y - s * 0.6)} Q${r1(x + s)} ${r1(y - s * 0.2)} ${r1(x + s * 0.5)} ${r1(y + s)} H${r1(x - s * 0.5)} Q${r1(x - s)} ${r1(y - s * 0.2)} ${r1(x - s * 0.3)} ${r1(y - s * 0.6)} Z" fill="#c2703f" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${r1(x - s * 0.65)} ${r1(y + s * 0.1)} H${r1(x + s * 0.65)}" stroke="#7a3f1f" stroke-width="1.2"/>`,
    flask: (x, y, s) => `<path d="M${r1(x - s * 0.25)} ${r1(y - s)} H${r1(x + s * 0.25)} V${r1(y - s * 0.3)} L${r1(x + s * 0.9)} ${r1(y + s)} H${r1(x - s * 0.9)} L${r1(x - s * 0.25)} ${r1(y - s * 0.3)} Z" fill="#f2eef8" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${r1(x - s * 0.6)} ${r1(y + s * 0.45)} L${r1(x + s * 0.6)} ${r1(y + s * 0.45)} L${r1(x + s * 0.85)} ${r1(y + s * 0.95)} H${r1(x - s * 0.85)} Z" fill="#b37fd6"/>`,
    quill: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y + s)} Q${r1(x - s * 0.2)} ${r1(y - s * 0.2)} ${r1(x + s)} ${r1(y - s)} Q${r1(x + s * 0.4)} ${r1(y + s * 0.4)} ${r1(x - s)} ${r1(y + s)} Z" fill="#f8f3e6" stroke="${INK}" stroke-width="1.2"/><circle cx="${r1(x - s * 0.6)}" cy="${r1(y + s * 0.85)}" r="${r1(s * 0.3)}" fill="#1f2a44"/>`,
    bubbles: (x, y, s) => `<rect x="${r1(x - s)}" y="${r1(y)}" width="${r1(s * 1.4)}" height="${r1(s * 0.9)}" rx="2" fill="#efe6c8" stroke="${INK}" stroke-width="1.2"/>${[[0.5, -0.5, 0.35], [0.1, -0.85, 0.22], [0.85, -0.05, 0.22]].map(([dx, dy, r]) => `<circle cx="${r1(x + dx * s)}" cy="${r1(y + dy * s)}" r="${r1(r * s)}" fill="#e8f4fb" stroke="#5d8fb8" stroke-width="1"/>`).join('')}`,
    button: (x, y, s) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(s)}" fill="#c98a45" stroke="${INK}" stroke-width="1.3"/>${[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([dx, dy]) => `<circle cx="${r1(x + dx * s)}" cy="${r1(y + dy * s)}" r="1.3" fill="${INK}"/>`).join('')}`,
    cleaver: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y - s * 0.7)} H${r1(x + s * 0.4)} V${r1(y + s * 0.3)} H${r1(x - s)} Z" fill="${STEEL}" stroke="${INK}" stroke-width="1.2"/><path d="M${r1(x + s * 0.4)} ${r1(y - s * 0.2)} L${r1(x + s * 1.1)} ${r1(y + s * 0.8)}" stroke="${WOOD.dark}" stroke-width="2.4" stroke-linecap="round"/>`,
    antler: (x, y, s) => `<path d="M${r1(x)} ${r1(y + s)} V${r1(y + s * 0.2)} M${r1(x)} ${r1(y + s * 0.3)} Q${r1(x - s * 1.1)} ${r1(y)} ${r1(x - s * 0.9)} ${r1(y - s)} M${r1(x - s * 0.6)} ${r1(y - s * 0.1)} L${r1(x - s * 0.2)} ${r1(y - s * 0.7)} M${r1(x)} ${r1(y + s * 0.3)} Q${r1(x + s * 1.1)} ${r1(y)} ${r1(x + s * 0.9)} ${r1(y - s)} M${r1(x + s * 0.6)} ${r1(y - s * 0.1)} L${r1(x + s * 0.2)} ${r1(y - s * 0.7)}" fill="none" stroke="#7a5a3a" stroke-width="2" stroke-linecap="round"/>`,
    bowl: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y - s * 0.1)} H${r1(x + s)} Q${r1(x + s * 0.9)} ${r1(y + s)} ${r1(x)} ${r1(y + s)} Q${r1(x - s * 0.9)} ${r1(y + s)} ${r1(x - s)} ${r1(y - s * 0.1)} Z" fill="#e6d2a8" stroke="${INK}" stroke-width="1.3"/><path d="M${r1(x + s * 0.2)} ${r1(y - s * 0.1)} L${r1(x + s * 0.8)} ${r1(y - s)}" stroke="${WOOD.dark}" stroke-width="1.8" stroke-linecap="round"/><path d="M${r1(x - s * 0.5)} ${r1(y - s * 0.4)} q2 -3 0 -5 M${r1(x - s * 0.1)} ${r1(y - s * 0.4)} q2 -3 0 -5" fill="none" stroke="#9a9890" stroke-width="1"/>`,
    lotus: (x, y, s) => `${[-0.6, 0, 0.6].map((dx) => `<path d="M${r1(x + dx * s)} ${r1(y + s * 0.6)} Q${r1(x + dx * s - s * 0.45)} ${r1(y - s * 0.2)} ${r1(x + dx * s * 1.3)} ${r1(y - s * (dx === 0 ? 1 : 0.6))} Q${r1(x + dx * s + s * 0.45)} ${r1(y - s * 0.2)} ${r1(x + dx * s)} ${r1(y + s * 0.6)} Z" fill="#e6a4c0" stroke="${INK}" stroke-width="1.1"/>`).join('')}<path d="M${r1(x - s)} ${r1(y + s * 0.7)} H${r1(x + s)}" stroke="${LEAF.mid}" stroke-width="1.8"/>`,
    sheep: (x, y, s) => `<ellipse cx="${r1(x - s * 0.1)}" cy="${r1(y)}" rx="${r1(s * 0.85)}" ry="${r1(s * 0.6)}" fill="#f8f4ea" stroke="${INK}" stroke-width="1.3"/><ellipse cx="${r1(x + s * 0.8)}" cy="${r1(y - s * 0.2)}" rx="${r1(s * 0.32)}" ry="${r1(s * 0.24)}" fill="#3b3632"/><path d="M${r1(x - s * 0.5)} ${r1(y + s * 0.5)} v${r1(s * 0.45)} M${r1(x + s * 0.3)} ${r1(y + s * 0.5)} v${r1(s * 0.45)}" stroke="${INK}" stroke-width="1.4"/>`,
    grape: (x, y, s) => `${[[-0.45, -0.5], [0.05, -0.5], [0.55, -0.5], [-0.2, -0.05], [0.3, -0.05], [0.05, 0.4]].map(([dx, dy]) => `<circle cx="${r1(x + dx * s)}" cy="${r1(y + dy * s)}" r="${r1(s * 0.3)}" fill="#7a3f86" stroke="${INK}" stroke-width="0.9"/>`).join('')}<path d="M${r1(x + s * 0.05)} ${r1(y - s * 0.8)} l1 -3" stroke="${WOOD.dark}" stroke-width="1.4"/>`,
    hide: (x, y, s) => `<path d="M${r1(x - s * 0.3)} ${r1(y - s)} Q${r1(x)} ${r1(y - s * 0.8)} ${r1(x + s * 0.3)} ${r1(y - s)} L${r1(x + s)} ${r1(y - s * 0.5)} L${r1(x + s * 0.5)} ${r1(y)} L${r1(x + s)} ${r1(y + s * 0.8)} L${r1(x)} ${r1(y + s)} L${r1(x - s)} ${r1(y + s * 0.8)} L${r1(x - s * 0.5)} ${r1(y)} L${r1(x - s)} ${r1(y - s * 0.5)} Z" fill="#a07850" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`,
    eye: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y)} Q${r1(x)} ${r1(y - s)} ${r1(x + s)} ${r1(y)} Q${r1(x)} ${r1(y + s)} ${r1(x - s)} ${r1(y)} Z" fill="#f8f3e6" stroke="${INK}" stroke-width="1.3"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(s * 0.35)}" fill="#4a3a6a"/>`,
    bell: (x, y, s) => `<path d="M${r1(x - s)} ${r1(y + s * 0.7)} Q${r1(x - s * 0.6)} ${r1(y + s * 0.4)} ${r1(x - s * 0.6)} ${r1(y - s * 0.2)} Q${r1(x - s * 0.6)} ${r1(y - s)} ${r1(x)} ${r1(y - s)} Q${r1(x + s * 0.6)} ${r1(y - s)} ${r1(x + s * 0.6)} ${r1(y - s * 0.2)} Q${r1(x + s * 0.6)} ${r1(y + s * 0.4)} ${r1(x + s)} ${r1(y + s * 0.7)} Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.3"/><circle cx="${r1(x)}" cy="${r1(y + s * 0.85)}" r="1.8" fill="${INK}"/>`,
    owl: (x, y, s) => `<ellipse cx="${r1(x)}" cy="${r1(y + s * 0.1)}" rx="${r1(s * 0.8)}" ry="${r1(s)}" fill="#a07850" stroke="${INK}" stroke-width="1.3"/><circle cx="${r1(x - s * 0.32)}" cy="${r1(y - s * 0.2)}" r="${r1(s * 0.28)}" fill="#f8f3e6" stroke="${INK}" stroke-width="0.9"/><circle cx="${r1(x + s * 0.32)}" cy="${r1(y - s * 0.2)}" r="${r1(s * 0.28)}" fill="#f8f3e6" stroke="${INK}" stroke-width="0.9"/><circle cx="${r1(x - s * 0.32)}" cy="${r1(y - s * 0.2)}" r="1.2" fill="${INK}"/><circle cx="${r1(x + s * 0.32)}" cy="${r1(y - s * 0.2)}" r="1.2" fill="${INK}"/>`,
};

/** Cell centres of a grid with about the given step inside the rectangle. */
function grid(x, y, w, h, step) {
    const columns = Math.max(1, Math.floor(w / step));
    const rows = Math.max(1, Math.floor(h / step));
    return Array.from({ length: columns * rows }, (_, i) => [x + ((i % columns) + 0.5) * (w / columns), y + (Math.floor(i / columns) + 0.5) * (h / rows)]);
}

export { Scene, ICON, COLORS, CLOTH, GOLD, WATER, STEEL, IRON, BRICK, GROUND, PALETTE_STRAW, grid };
