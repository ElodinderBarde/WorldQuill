// Painting primitives of the interior stamps (interiorStamps.mjs): a warm shared palette, wood with plank seams and
// grain, cloth with folds, metal shine, stone, fire, candle glow and helpers for SVG paths. Coordinates are pixels;
// interiorStamps.mjs fixes the scale. All randomness comes from the Pen of the stamp (seeded by its key).

import { r1 } from './handDrawnStamps.mjs';

export const TAU = Math.PI * 2;
export const INK = '#2a1a10';
export const LINE = 1.6;
export const THIN = 1;
export const FINE = 0.6;

export const WOOD = {
    oak: { light: '#d8aa6b', mid: '#b07a43', dark: '#7c4f27', grain: '#5a3517' },
    walnut: { light: '#ad7c4f', mid: '#83552f', dark: '#58361b', grain: '#3a210e' },
    pine: { light: '#e8c891', mid: '#cc9f62', dark: '#9b6d3b', grain: '#7a5027' },
    ebony: { light: '#7d5944', mid: '#58392a', dark: '#38231a', grain: '#22140c' },
    grey: { light: '#bfab8f', mid: '#9b876d', dark: '#6e5f4c', grain: '#4f4236' },
    mahogany: { light: '#b8664c', mid: '#8c4433', dark: '#5f2a1f', grain: '#43180e' },
};

export const CLOTH = {
    red: { light: '#c9483c', mid: '#9d2a24', dark: '#681613' },
    green: { light: '#78a457', mid: '#4f7c3b', dark: '#2e5124' },
    blue: { light: '#6487bb', mid: '#3e6193', dark: '#253e63' },
    cream: { light: '#fbf3df', mid: '#e8d9b6', dark: '#c0aa82' },
    white: { light: '#ffffff', mid: '#efebe3', dark: '#c8c0b2' },
    purple: { light: '#9468a8', mid: '#6c4480', dark: '#45284f' },
    ochre: { light: '#e3bd66', mid: '#c0923d', dark: '#8a6424' },
    leather: { light: '#ad7244', mid: '#83502b', dark: '#56301a' },
    wool: { light: '#a89a86', mid: '#857764', dark: '#5c5144' },
    linen: { light: '#f2e6cb', mid: '#dccaa2', dark: '#b29d75' },
    burlap: { light: '#ead9b0', mid: '#cdb684', dark: '#9b8258' },
    teal: { light: '#5eaaa0', mid: '#3a8077', dark: '#21524c' },
    pink: { light: '#e3a3b5', mid: '#c27390', dark: '#8a4762' },
};

export const METAL = {
    iron: { light: '#9c9da2', mid: '#5f6166', dark: '#33353a' },
    steel: { light: '#eef1f4', mid: '#aeb5bd', dark: '#6b727b' },
    brass: { light: '#f6da86', mid: '#c99b3e', dark: '#87611f' },
    gold: { light: '#fff0a8', mid: '#e3b54c', dark: '#9a711d' },
    copper: { light: '#f4b088', mid: '#c4703f', dark: '#84431f' },
    pewter: { light: '#d9dad6', mid: '#9fa19c', dark: '#676964' },
};

export const STONE = {
    grey: { light: '#d3ccbf', mid: '#a69e90', dark: '#6f685d', grain: '#4b463f' },
    warm: { light: '#dccdb4', mid: '#b4a084', dark: '#7a6a55', grain: '#53473a' },
    dark: { light: '#9d978e', mid: '#76716a', dark: '#4b4743', grain: '#33302d' },
    brick: { light: '#cf8460', mid: '#a95a3b', dark: '#723722', grain: '#4c2416' },
};

export const CLAY = { light: '#e0a072', mid: '#b96d41', dark: '#7f4428' };
export const GOLD = '#e8bd55';
export const GOLD_DARK = '#9a711d';
export const PAPER = { light: '#fbf2da', mid: '#eadbb5', dark: '#bea77b' };
export const STRAW = { light: '#f0d995', mid: '#d4b265', dark: '#a8863e' };
export const WATER = { light: '#b5dbef', mid: '#5f97be', dark: '#2f5876' };
export const FIRE = { core: '#fffbe2', yellow: '#ffd862', orange: '#ff9b30', red: '#d2481a', ember: '#5a1a0a' };
export const GLASS = {
    green: '#3f7d48', brown: '#7d4f22', clear: '#cfe5e8', blue: '#3f69b5', purple: '#8a48b5',
    red: '#bf3644', amber: '#d9902a', teal: '#2f9f97', pink: '#df8fb5',
};
export const FOOD = {
    bread: '#cf8e45', crust: '#97591f', apple: '#c2352a', appleGreen: '#8fb53d', pear: '#cdbf4a',
    cheese: '#f2c84c', rind: '#c98f2a', meat: '#a8452c', fat: '#efd8c0', grape: '#6d3a7c', leaf: '#4f8a3a',
};

// Numbers and paths

/** Colour between a and b (both #rrggbb). */
export function mix(a, b, t) {
    const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
    return `#${[0, 1, 2].map((i) => Math.round(channel(a, i) * (1 - t) + channel(b, i) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** Opacity and other small factors with two decimals. */
export const o2 = (n) => Math.round(n * 100) / 100;
export const f = r1;

export function rr(x, y, w, h, radius = 0) {
    const r = Math.max(0, Math.min(radius, w / 2, h / 2));
    if (r <= 0) return `M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}H${f(x)}Z`;
    const a = `A${f(r)} ${f(r)} 0 0 1`;
    return `M${f(x + r)} ${f(y)}H${f(x + w - r)}${a} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}${a} ${f(x + w - r)} ${f(y + h)}`
        + `H${f(x + r)}${a} ${f(x)} ${f(y + h - r)}V${f(y + r)}${a} ${f(x + r)} ${f(y)}Z`;
}

export function ell(cx, cy, rx, ry = rx) {
    return `M${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx - rx)} ${f(cy)}Z`;
}

export const poly = (points) => `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
export const open = (points) => `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}`;

/** Points on an ellipse; start and end in radians (y points down, so growing angles turn clockwise). */
export function ring(cx, cy, count, rx, ry = rx, start = 0, end = start + TAU) {
    const closed = Math.abs(end - start - TAU) < 1e-9;
    return Array.from({ length: count }, (_, i) => {
        const a = start + ((end - start) * i) / (closed ? count : Math.max(1, count - 1));
        return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    });
}

/** Smooth curve through the points (Catmull-Rom as cubic Bezier). */
export function smooth(points, closed = true) {
    const n = points.length;
    const at = (i) => points[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${f(points[0][0])} ${f(points[0][1])}`;
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; ++i) {
        const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return closed ? `${d}Z` : d;
}

/** Irregular rounded blob around an ellipse. */
export function blob(pen, cx, cy, rx, ry, count = 9, irregular = 0.12, rotation = 0) {
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const points = Array.from({ length: count }, (_, i) => {
        const a = (i / count) * TAU + pen.jitter(0.12);
        const k = 1 + pen.jitter(irregular);
        const x = rx * k * Math.cos(a);
        const y = ry * k * Math.sin(a);
        return [cx + x * cos - y * sin, cy + x * sin + y * cos];
    });
    return smooth(points);
}

// SVG elements

export const fill = (d, color, opacity = 1) => `<path d="${d}" fill="${color}"${opacity < 1 ? ` opacity="${o2(opacity)}"` : ''}/>`;

export const outline = (d, width = LINE, color = INK, opacity = 1) => (width > 0
    ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${f(width)}" stroke-linejoin="round" stroke-linecap="round"${opacity < 1 ? ` opacity="${o2(opacity)}"` : ''}/>`
    : '');

export const shape = (d, color, width = LINE, stroke = INK) => `<path d="${d}" fill="${color}" stroke="${stroke}" stroke-width="${f(width)}" stroke-linejoin="round"/>`;

export const stroke = (d, color, width, opacity = 1, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${f(width)}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${o2(opacity)}"` : ''}${extra}/>`;

export const dot = (cx, cy, r, color, opacity = 1) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${color}"${opacity < 1 ? ` opacity="${o2(opacity)}"` : ''}/>`;

export const group = (content, transform) => `<g transform="${transform}">${content}</g>`;

/** Linear gradient in the bounding box; vector [x1, y1, x2, y2]. stops: [offset, color, opacity?]. */
export function linear(pen, stops, [x1, y1, x2, y2] = [0, 0, 0.6, 1]) {
    const id = pen.id('l');
    pen.defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stopList(stops)}</linearGradient>`);
    return `url(#${id})`;
}

export function radial(pen, stops, { cx = 0.5, cy = 0.5, r = 0.5, fx = cx, fy = cy } = {}) {
    const id = pen.id('r');
    pen.defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stopList(stops)}</radialGradient>`);
    return `url(#${id})`;
}

const stopList = (stops) => stops.map(([offset, color, opacity = 1]) => `<stop offset="${o2(offset)}" stop-color="${color}"${opacity < 1 ? ` stop-opacity="${o2(opacity)}"` : ''}/>`).join('');

export function clip(pen, d, content) {
    const id = pen.id('k');
    pen.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    return `<g clip-path="url(#${id})">${content}</g>`;
}

/** Content outside the path only (inside a large frame, even-odd rule). */
export function outside(pen, d, content) {
    const id = pen.id('k');
    pen.defs.push(`<clipPath id="${id}"><path d="M-2000 -2000H4000V4000H-2000Z ${d}" clip-rule="evenodd"/></clipPath>`);
    return `<g clip-path="url(#${id})">${content}</g>`;
}

/** Blurred dark copy of a path: the shadow of a part that lies on another part. */
export function castShadow(pen, d, { dx = 1.5, dy = 2.2, blur = 1.6, opacity = 0.35 } = {}) {
    const id = pen.id('b');
    pen.defs.push(`<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f(blur)}"/></filter>`);
    return `<path d="${d}" fill="#1a0f08" opacity="${o2(opacity)}" transform="translate(${f(dx)} ${f(dy)})" filter="url(#${id})"/>`;
}

export function blurred(pen, content, blur) {
    const id = pen.id('b');
    pen.defs.push(`<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f(blur)}"/></filter>`);
    return `<g filter="url(#${id})">${content}</g>`;
}

/** Light band inside the upper left edge and dark band inside the lower right edge (must be clipped to the shape). */
export function bevel(d, size, light = '#ffffff', dark = '#000000', lightOpacity = 0.32, darkOpacity = 0.26) {
    if (size <= 0) return '';
    return `<path d="${d}" transform="translate(${f(size)} ${f(size)})" fill="none" stroke="${light}" stroke-width="${f(size * 1.7)}" opacity="${o2(lightOpacity)}"/>`
        + `<path d="${d}" transform="translate(${f(-size)} ${f(-size)})" fill="none" stroke="${dark}" stroke-width="${f(size * 1.7)}" opacity="${o2(darkOpacity)}"/>`;
}

// Surfaces

/** Wood grain: thin wavy lines along the direction, bundled in a few paths. */
export function grain(pen, [x, y, w, h], tone, dir = 'x', density = 1) {
    const along = dir === 'x' ? w : h;
    const across = dir === 'x' ? h : w;
    const count = Math.max(2, Math.round((across / 2.4) * density));
    const buckets = new Map();
    for (let i = 0; i < count; ++i) {
        const base = pen.between(-1, across + 1);
        const amplitude = pen.between(0.2, 1.3);
        const frequency = pen.between(0.012, 0.05);
        const phase = pen.between(0, TAU);
        const start = pen.between(-8, along * 0.35);
        const end = pen.between(along * 0.55, along + 8);
        const points = [];
        for (let t = start; t < end + 4; t += 4) {
            const offset = base + amplitude * Math.sin(t * frequency + phase);
            points.push(dir === 'x' ? [x + t, y + offset] : [x + offset, y + t]);
        }
        const kind = `${pen.random() < 0.27 ? 'l' : 'd'}${Math.floor(pen.random() * 3)}`;
        if (!buckets.has(kind)) buckets.set(kind, []);
        buckets.get(kind).push(open(points));
    }
    return [...buckets.entries()].map(([kind, paths]) => {
        const light = kind[0] === 'l';
        const level = Number(kind[1]);
        const opacity = light ? 0.2 + level * 0.08 : 0.16 + level * 0.11;
        return stroke(paths.join(' '), light ? tone.light : tone.grain, 0.45 + level * 0.2, opacity);
    }).join('');
}

/** Short soft brush marks: the painted texture. */
export function dabs(pen, [x, y, w, h], color, count, { length = 6, width = 1.6, opacity = 0.16, angle = null } = {}) {
    const marks = Array.from({ length: count }, () => {
        const px = x + pen.random() * w;
        const py = y + pen.random() * h;
        const a = angle === null ? pen.random() * Math.PI : angle + pen.jitter(0.3);
        const l = length * pen.between(0.5, 1.2);
        return `M${f(px)} ${f(py)}l${f(l * Math.cos(a))} ${f(l * Math.sin(a))}`;
    });
    return marks.length > 0 ? stroke(marks.join(''), color, width, opacity) : '';
}

/**
 * Wooden surface: gradient, plank seams (planks > 1) with butt joints on long boards, grain, knots, bevel, outline.
 * dir: the direction of the boards ('x' or 'y').
 */
export function wood(pen, d, box, tone, { dir = 'x', planks = 0, density = 1, line: width = LINE, bevelSize = 1.3, knots = 1, joints = true } = {}) {
    const [x, y, w, h] = box;
    const gradient = linear(pen, [[0, tone.light], [0.5, tone.mid], [1, tone.dark]], dir === 'x' ? [0, 0, 0.35, 1] : [0, 0, 1, 0.35]);
    const inner = [];
    const across = dir === 'x' ? h : w;
    const along = dir === 'x' ? w : h;
    if (planks > 1) {
        const size = across / planks;
        const seams = [];
        for (let i = 0; i < planks; ++i) {
            const a = size * i;
            const shade = pen.jitter(1);
            const [rx, ry, rw, rh] = dir === 'x' ? [x - 2, y + a, w + 4, size] : [x + a, y - 2, size, h + 4];
            inner.push(`<rect x="${f(rx)}" y="${f(ry)}" width="${f(rw)}" height="${f(rh)}" fill="${shade > 0 ? '#fff' : '#000'}" opacity="${o2(Math.abs(shade) * 0.09)}"/>`);
            if (i > 0) seams.push(dir === 'x' ? `M${f(x - 2)} ${f(y + a)}H${f(x + w + 2)}` : `M${f(x + a)} ${f(y - 2)}V${f(y + h + 2)}`);
            if (joints && along / size > 5.5 && pen.random() < 0.7) {
                const p = along * pen.between(0.2, 0.8);
                seams.push(dir === 'x' ? `M${f(x + p)} ${f(y + a)}V${f(y + a + size)}` : `M${f(x + a)} ${f(y + p)}H${f(x + a + size)}`);
            }
        }
        inner.push(grain(pen, box, tone, dir, density));
        if (seams.length > 0) {
            const shift = dir === 'x' ? 'translate(0 0.8)' : 'translate(0.8 0)';
            inner.push(stroke(seams.join(''), tone.light, 0.7, 0.4, ` transform="${shift}"`));
            inner.push(stroke(seams.join(''), tone.grain, 1, 0.85));
        }
    } else {
        inner.push(grain(pen, box, tone, dir, density));
    }
    const knotCount = Math.round((w * h) / 4500 * knots + pen.random() * knots * 0.6);
    for (let i = 0; i < knotCount; ++i) {
        const kx = x + pen.between(0.12, 0.88) * w;
        const ky = y + pen.between(0.12, 0.88) * h;
        const [krx, kry] = dir === 'x' ? [pen.between(2, 3.6), pen.between(1, 1.6)] : [pen.between(1, 1.6), pen.between(2, 3.6)];
        inner.push(`<ellipse cx="${f(kx)}" cy="${f(ky)}" rx="${f(krx)}" ry="${f(kry)}" fill="${tone.dark}" opacity="0.55" stroke="${tone.grain}" stroke-width="0.6"/>`);
        inner.push(`<ellipse cx="${f(kx)}" cy="${f(ky)}" rx="${f(krx * 1.9)}" ry="${f(kry * 1.9)}" fill="none" stroke="${tone.grain}" stroke-width="0.5" opacity="0.35"/>`);
    }
    inner.push(dabs(pen, box, tone.light, Math.round((w * h) / 260), { length: 7, width: 1.8, opacity: 0.12, angle: dir === 'x' ? 0 : Math.PI / 2 }));
    inner.push(bevel(d, bevelSize));
    return `<path d="${d}" fill="${gradient}"/>${clip(pen, d, inner.join(''))}${outline(d, width)}`;
}

/** Fabric: soft gradient, folds (dark and light curves) along dir, small sheen dabs, outline. */
export function cloth(pen, d, box, tone, { dir = 'y', folds = 3, line: width = THIN, lineColor = INK, sheen = 0.12, extra = '' } = {}) {
    const [x, y, w, h] = box;
    const gradient = radial(pen, [[0, tone.light], [0.65, tone.mid], [1, tone.dark]], { cx: 0.38, cy: 0.32, r: 0.85 });
    const inner = [extra];
    for (let i = 0; i < folds; ++i) {
        const p = pen.between(0.08, 0.92);
        const sway = pen.between(1.5, 4) * (pen.random() < 0.5 ? -1 : 1);
        const from = pen.between(-0.1, 0.25);
        const to = pen.between(0.75, 1.1);
        const points = dir === 'y'
            ? [[x + w * p, y + h * from], [x + w * p + sway, y + h * (from + to) / 2], [x + w * p - sway * 0.4, y + h * to]]
            : [[x + w * from, y + h * p], [x + w * (from + to) / 2, y + h * p + sway], [x + w * to, y + h * p - sway * 0.4]];
        const d2 = smooth(points, false);
        inner.push(stroke(d2, tone.dark, pen.between(1.6, 3), 0.32));
        inner.push(stroke(d2, tone.light, pen.between(0.8, 1.4), 0.35, ` transform="translate(${dir === 'y' ? 1.6 : 0} ${dir === 'y' ? 0 : 1.6})"`));
    }
    if (sheen > 0) inner.push(dabs(pen, box, tone.light, Math.round((w * h) / 180), { length: 5, width: 2, opacity: sheen }));
    return `<path d="${d}" fill="${gradient}"/>${clip(pen, d, inner.join(''))}${outline(d, width, lineColor)}`;
}

/** Polished metal: a bright band across the surface. */
export function metal(pen, d, tone, { line: width = THIN, vector = [0, 0, 1, 1] } = {}) {
    const gradient = linear(pen, [[0, tone.mid], [0.3, tone.light], [0.48, tone.mid], [1, tone.dark]], vector);
    return `<path d="${d}" fill="${gradient}" stroke="${INK}" stroke-width="${f(width)}" stroke-linejoin="round"/>`;
}

/** Stone block: lit from the upper left, a few pores and a crack. */
export function stoneBlock(pen, d, box, tone = STONE.grey, { line: width = THIN, crack = true } = {}) {
    const [x, y, w, h] = box;
    const gradient = radial(pen, [[0, tone.light], [0.7, tone.mid], [1, tone.dark]], { cx: 0.35, cy: 0.3, r: 0.85 });
    const inner = [dabs(pen, box, tone.dark, Math.max(2, Math.round((w * h) / 70)), { length: 1.2, width: 1, opacity: 0.3 })];
    inner.push(dabs(pen, box, tone.light, Math.max(1, Math.round((w * h) / 120)), { length: 3, width: 1.4, opacity: 0.3 }));
    if (crack && w * h > 150 && pen.random() < 0.6) {
        const sx = x + w * pen.between(0.2, 0.8);
        const sy = y + h * pen.between(0.2, 0.8);
        inner.push(stroke(open([[sx, sy], [sx + pen.jitter(w * 0.25), sy + pen.jitter(h * 0.25)], [sx + pen.jitter(w * 0.35), sy + pen.jitter(h * 0.35)]]), tone.grain, 0.6, 0.6));
    }
    inner.push(bevel(d, 1, '#fff', '#000', 0.25, 0.2));
    return `<path d="${d}" fill="${gradient}"/>${clip(pen, d, inner.join(''))}${outline(d, width)}`;
}

// Fire and light

/** Light on the surroundings: a transparent radial glow (drawn above the shadow layer). */
export function glow(pen, cx, cy, r, color = FIRE.orange, strength = 0.5) {
    const gradient = radial(pen, [[0, color, strength], [0.35, color, strength * 0.55], [0.7, color, strength * 0.18], [1, color, 0]]);
    return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${gradient}"/>`;
}

/** Flame seen from above: a teardrop in three colours; angle in degrees of the tip (-90: up). */
export function flame(cx, cy, size, angle = -90) {
    const tear = 'M0 -1.9C0.55 -1 1 -0.5 1 0.1A1 1 0 0 1 -1 0.1C-1 -0.5 -0.55 -1 0 -1.9Z';
    return `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(angle + 90)}) scale(${o2(size)})">`
        + `<path d="${tear}" fill="${FIRE.red}" opacity="0.9"/>`
        + `<path d="${tear}" fill="${FIRE.orange}" transform="translate(0 0.12) scale(0.8)"/>`
        + `<path d="${tear}" fill="${FIRE.yellow}" transform="translate(0 0.3) scale(0.55)"/>`
        + `<path d="${tear}" fill="${FIRE.core}" transform="translate(0 0.45) scale(0.28)"/></g>`;
}

/** Glowing bed of embers with dark coal pieces and sparks. */
export function embers(pen, cx, cy, rx, ry, count = 14) {
    const bed = radial(pen, [[0, '#fff3b0'], [0.28, '#ffb43e'], [0.62, '#d6501c'], [1, '#3d1408']]);
    const coals = Array.from({ length: count }, () => {
        const a = pen.random() * TAU;
        const k = Math.sqrt(pen.random()) * 0.85;
        const px = cx + Math.cos(a) * rx * k;
        const py = cy + Math.sin(a) * ry * k;
        const s = pen.between(2, 4.5) * Math.min(1.4, Math.max(0.6, rx / 25));
        const hot = pen.random() < 0.35;
        return `<path d="${blob(pen, px, py, s, s * 0.75, 6, 0.25, pen.random() * 3)}" fill="${hot ? '#ff8a28' : '#2d1710'}" stroke="${hot ? '#ffd36b' : '#ff7d24'}" stroke-width="0.6" opacity="0.92"/>`;
    }).join('');
    const sparks = Array.from({ length: Math.round(count / 2) }, () => dot(cx + pen.jitter(rx * 0.8), cy + pen.jitter(ry * 0.8), pen.between(0.4, 0.9), FIRE.yellow, 0.9)).join('');
    return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${bed}"/>${coals}${sparks}`;
}

/** Log lying from (x1, y1) to (x2, y2): bark, a light centre line and a cut end at the second point. */
export function log(pen, x1, y1, x2, y2, r, { bark = '#6a4529', end = '#dcb27a', charred = false } = {}) {
    const d = `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
    const barkColor = charred ? '#2c1a12' : bark;
    const length = Math.hypot(x2 - x1, y2 - y1);
    const cracks = charred ? stroke(d, '#ff7a22', r * 0.35, 0.8, ` stroke-dasharray="${f(length * 0.12)} ${f(length * 0.08)}"`) : '';
    return stroke(d, INK, r * 2 + THIN * 1.6)
        + stroke(d, barkColor, r * 2)
        + stroke(d, '#000', r * 0.9, 0.25, ` stroke-dasharray="${f(r * 1.4)} ${f(r * 0.9)}" transform="translate(0 ${f(r * 0.45)})"`)
        + stroke(d, '#ffffff', r * 0.45, 0.16, ` transform="translate(0 ${f(-r * 0.45)})"`)
        + cracks
        + `<circle cx="${f(x2)}" cy="${f(y2)}" r="${f(r * 0.86)}" fill="${charred ? '#3b2418' : end}" stroke="${INK}" stroke-width="0.7"/>`
        + `<circle cx="${f(x2)}" cy="${f(y2)}" r="${f(r * 0.45)}" fill="none" stroke="${charred ? '#ff8a2a' : '#a77a45'}" stroke-width="0.6"/>`;
}

/** Thin lines of writing on paper. */
export function writing(pen, x, y, w, h, gap = 2.4, color = '#6b5a45') {
    const rows = [];
    for (let ly = y; ly < y + h; ly += gap) {
        const end = x + w * pen.between(0.55, 1);
        rows.push(`M${f(x)} ${f(ly)}H${f(end)}`);
    }
    return stroke(rows.join(''), color, 0.45, 0.7);
}
