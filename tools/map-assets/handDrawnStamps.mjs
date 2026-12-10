// Stamps of the default style "Standard": top-down, hand-inked comic look. Thick wobbly ink outlines, flat muted
// fills with paint strokes, roof ridges with tick marks, a soft drop shadow. All randomness is seeded, so the files
// stay the same on every run (the seeder only imports changed files).

const INK = '#161311';
const INK_WIDTH = 3.4;
const SHADOW_BLUR = 2.6;
const SHADOW_OFFSET = [3, 4];
const SHADOW_ALPHA = 0.45;

const PALETTE = {
    red: { light: '#c98370', dark: '#a2604f', paint: '#e0a28f' },
    sage: { light: '#a6b37f', dark: '#829061', paint: '#c3cf9e' },
    slate: { light: '#7389b3', dark: '#566b95', paint: '#9aaed4' },
    ochre: { light: '#d8b680', dark: '#b7925f', paint: '#ead2a4' },
    grey: { light: '#a3a6aa', dark: '#7f8388', paint: '#c4c7ca' },
    pink: { light: '#cf948c', dark: '#ad716b', paint: '#e6b4ac' },
    olive: { light: '#b4ad7a', dark: '#918a5c', paint: '#cfc898' },
    brown: { light: '#a57c5c', dark: '#835e43', paint: '#c39b78' },
};
const WOOD = { light: '#e4c79c', mid: '#c9a06d', dark: '#8b6541' };
const STONE = { light: '#c6c3bb', mid: '#a5a29b', dark: '#86837d', top: '#dedbd3' };
const LEAF = { dark: '#2f5a34', mid: '#4b8048', light: '#6aa15f', ink: '#14251a' };
const EARTH = { light: '#c8ab80', mid: '#7a5536', dark: '#5b3c26' };
const WATER = '#5d8fb8';
const SAIL = '#cfe2ef';

// Deterministic pseudo random numbers (mulberry32).
function seeded(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const r1 = (n) => Math.round(n * 10) / 10;
const pts = (list) => list.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ');
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const circlePoints = (cx, cy, r, count, start = 0, end = Math.PI * 2) =>
    Array.from({ length: count }, (_, i) => {
        const a = start + ((end - start) * i) / (count - (end - start >= Math.PI * 2 ? 0 : 1));
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    });

/** Drawing helper of one stamp: random source, unique ids and the defs of the file. */
class Pen {
    constructor(key, seed) {
        this.key = key;
        this.random = seeded(seed);
        this.count = 0;
        this.defs = [];
    }

    id(prefix) {
        this.count += 1;
        return `${this.key}-${prefix}${this.count}`;
    }

    jitter(amount) {
        return (this.random() * 2 - 1) * amount;
    }

    between(min, max) {
        return min + this.random() * (max - min);
    }

    /** Wobbly path through the points: every edge is cut in short pieces that move a little sideways. */
    wobble(points, closed = true, amount = 1.1, step = 13) {
        const out = [];
        const last = closed ? points.length : points.length - 1;
        for (let i = 0; i < last; ++i) {
            const [ax, ay] = points[i];
            const [bx, by] = points[(i + 1) % points.length];
            const length = Math.hypot(bx - ax, by - ay) || 1;
            const nx = -(by - ay) / length;
            const ny = (bx - ax) / length;
            const pieces = Math.max(1, Math.round(length / step));
            for (let k = 0; k < pieces; ++k) {
                const t = k / pieces;
                const offset = k === 0 ? this.jitter(amount * 0.4) : this.jitter(amount);
                out.push([ax + (bx - ax) * t + nx * offset, ay + (by - ay) * t + ny * offset]);
            }
        }
        if (!closed) out.push(points[points.length - 1]);
        return `M${out.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L')}${closed ? ' Z' : ''}`;
    }

    shape(points, fill, { width = INK_WIDTH, closed = true, amount = 1.1, stroke = INK, extra = '' } = {}) {
        return `<path d="${this.wobble(points, closed, amount)}" fill="${closed ? fill : 'none'}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
    }

    fillOnly(points, fill, opacity = 1) {
        return `<path d="${this.wobble(points, true, 0.6)}" fill="${fill}"${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;
    }

    line(points, { width = INK_WIDTH, stroke = INK, amount = 0.8, opacity = 1 } = {}) {
        return `<path d="${this.wobble(points, false, amount, 10)}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;
    }

    /** Paint strokes inside a shape: short lighter or darker brush marks, clipped to the shape. */
    paint(points, color, count, { length = 10, angle = 0, spread = 0.5, width = 2.2, opacity = 0.45 } = {}) {
        const clip = this.id('c');
        this.defs.push(`<clipPath id="${clip}"><polygon points="${pts(points)}"/></clipPath>`);
        const xs = points.map(([x]) => x);
        const ys = points.map(([, y]) => y);
        const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        const strokes = Array.from({ length: count }, () => {
            const x = this.between(minX, maxX);
            const y = this.between(minY, maxY);
            const a = angle + this.jitter(spread);
            const l = length * this.between(0.5, 1.2);
            return `M${r1(x)} ${r1(y)} q${r1((l / 2) * Math.cos(a) + this.jitter(2))} ${r1((l / 2) * Math.sin(a) + this.jitter(2))} ${r1(l * Math.cos(a))} ${r1(l * Math.sin(a))}`;
        }).join(' ');
        return `<g clip-path="url(#${clip})"><path d="${strokes}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/></g>`;
    }

    shadowFilter() {
        const id = this.id('s');
        this.defs.push(`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">`
            + `<feGaussianBlur in="SourceAlpha" stdDeviation="${SHADOW_BLUR}"/><feOffset dx="${SHADOW_OFFSET[0]}" dy="${SHADOW_OFFSET[1]}"/>`
            + `<feComponentTransfer><feFuncA type="linear" slope="${SHADOW_ALPHA}"/></feComponentTransfer>`
            + '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>');
        return id;
    }
}

function document(pen, width, height, content, { shadow = true } = {}) {
    const filter = shadow ? pen.shadowFilter() : null;
    const body = filter ? `<g filter="url(#${filter})">${content}</g>` : content;
    const defs = pen.defs.length > 0 ? `<defs>${pen.defs.join('')}</defs>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${defs}${body}</svg>\n`;
}

// Building parts

/** Short ink dashes across a ridge, the typical mark of the style. */
function ridgeTicks(pen, from, to, spacing = 15, size = 4.5) {
    const [ax, ay] = from;
    const [bx, by] = to;
    const length = Math.hypot(bx - ax, by - ay);
    if (length < 1) return '';
    const nx = -(by - ay) / length;
    const ny = (bx - ax) / length;
    const count = Math.max(1, Math.floor(length / spacing));
    return Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        const x = ax + (bx - ax) * t + pen.jitter(1.5);
        const y = ay + (by - ay) * t + pen.jitter(1.5);
        const s = size * pen.between(0.8, 1.2);
        return pen.line([[x - nx * s, y - ny * s], [x + nx * s, y + ny * s]], { width: 2.4, amount: 0.3 });
    }).join('');
}

/** Short dashes on a roof face from the eave towards the ridge. */
function eaveMarks(pen, edgeFrom, edgeTo, inward, count, depth) {
    return Array.from({ length: count }, (_, i) => {
        const t = (i + 0.3 + pen.random() * 0.4) / count;
        const x = edgeFrom[0] + (edgeTo[0] - edgeFrom[0]) * t;
        const y = edgeFrom[1] + (edgeTo[1] - edgeFrom[1]) * t;
        const d = depth * pen.between(0.5, 1);
        return pen.line([[x + inward[0] * 3, y + inward[1] * 3], [x + inward[0] * (3 + d), y + inward[1] * (3 + d)]], { width: 2.2, amount: 0.3 });
    }).join('');
}

/**
 * Roof of a rectangular wing. gable: two faces and a ridge along the long axis; hip: four faces.
 * marks: 'dash' (eave dashes) or 'triangle' (small triangles on the faces).
 */
function roof(pen, x, y, w, h, colors, { kind = 'gable', marks = 'dash' } = {}) {
    const horizontal = w >= h;
    const outline = rect(x, y, w, h);
    const parts = [];
    let ridge;
    if (horizontal) {
        const my = y + h / 2;
        const inset = kind === 'hip' ? h / 2 : 0;
        ridge = [[x + inset, my], [x + w - inset, my]];
        parts.push(pen.fillOnly([[x, y], [x + w, y], ridge[1], ridge[0]], colors.light));
        parts.push(pen.fillOnly([[x, y + h], [x + w, y + h], ridge[1], ridge[0]], colors.dark));
        if (kind === 'hip') {
            parts.push(pen.fillOnly([[x, y], ridge[0], [x, y + h]], colors.light, 0.85));
            parts.push(pen.fillOnly([[x + w, y], ridge[1], [x + w, y + h]], colors.dark, 0.9));
        }
    } else {
        const mx = x + w / 2;
        const inset = kind === 'hip' ? w / 2 : 0;
        ridge = [[mx, y + inset], [mx, y + h - inset]];
        parts.push(pen.fillOnly([[x, y], [x, y + h], ridge[1], ridge[0]], colors.light));
        parts.push(pen.fillOnly([[x + w, y], [x + w, y + h], ridge[1], ridge[0]], colors.dark));
        if (kind === 'hip') {
            parts.push(pen.fillOnly([[x, y], ridge[0], [x + w, y]], colors.light, 0.85));
            parts.push(pen.fillOnly([[x, y + h], ridge[1], [x + w, y + h]], colors.dark, 0.9));
        }
    }
    parts.push(pen.paint(outline, colors.paint, Math.round((w * h) / 260), { length: 12, angle: horizontal ? Math.PI / 2 : 0, opacity: 0.35 }));
    parts.push(pen.paint(outline, '#000', Math.round((w * h) / 420), { length: 9, angle: horizontal ? 0 : Math.PI / 2, opacity: 0.12 }));
    if (kind === 'hip') {
        const corners = outline;
        const ends = horizontal ? [ridge[0], ridge[1], ridge[1], ridge[0]] : [ridge[0], ridge[0], ridge[1], ridge[1]];
        corners.forEach((corner, i) => parts.push(pen.line([corner, ends[i]], { width: 2.6, amount: 0.5 })));
    }
    parts.push(pen.line(ridge, { width: 3, amount: 0.6 }));
    parts.push(ridgeTicks(pen, ridge[0], ridge[1]));
    if (marks === 'dash') {
        const span = horizontal ? w : h;
        const depth = (horizontal ? h : w) * 0.22;
        const count = Math.max(1, Math.round(span / 30));
        if (horizontal) {
            parts.push(eaveMarks(pen, [x, y], [x + w, y], [0, 1], count, depth));
            parts.push(eaveMarks(pen, [x, y + h], [x + w, y + h], [0, -1], count, depth));
        } else {
            parts.push(eaveMarks(pen, [x, y], [x, y + h], [1, 0], count, depth));
            parts.push(eaveMarks(pen, [x + w, y], [x + w, y + h], [-1, 0], count, depth));
        }
    } else if (marks === 'triangle') {
        const span = horizontal ? w : h;
        const count = Math.max(1, Math.round(span / 34));
        for (let i = 0; i < count; ++i) {
            const t = (i + 0.5) / count;
            [0.25, 0.75].forEach((side) => {
                const cx = horizontal ? x + w * t : x + w * side;
                const cy = horizontal ? y + h * side : y + h * t;
                const s = Math.min(w, h) * 0.13;
                parts.push(pen.shape([[cx - s, cy + s * 0.7], [cx + s, cy + s * 0.7], [cx, cy - s * 0.8]], 'none', { width: 2.2, amount: 0.3 }));
            });
        }
    }
    parts.push(pen.shape(outline, 'none', { amount: 1.2 }));
    return parts.join('');
}

function chimney(pen, x, y, size = 9) {
    return pen.shape(rect(x, y, size, size), STONE.top, { width: 2.6, amount: 0.4 })
        + pen.shape(rect(x + size * 0.3, y + size * 0.3, size * 0.4, size * 0.4), '#3b3632', { width: 1.2, amount: 0.2 });
}

/** Wooden stairs: light slats across the walking direction. */
function stairs(pen, x, y, w, h, steps = 4) {
    const horizontal = w >= h;
    const slats = Array.from({ length: steps }, (_, i) => {
        if (horizontal) {
            const sx = x + (w / steps) * i;
            return pen.shape(rect(sx + 1, y, w / steps - 2, h), WOOD.light, { width: 2, amount: 0.3 });
        }
        const sy = y + (h / steps) * i;
        return pen.shape(rect(x, sy + 1, w, h / steps - 2), WOOD.light, { width: 2, amount: 0.3 });
    });
    return slats.join('');
}

function barrel(pen, cx, cy, r) {
    return `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${WOOD.mid}" stroke="${INK}" stroke-width="2.4"/>`
        + `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 0.62)}" fill="none" stroke="${WOOD.dark}" stroke-width="1.8"/>`
        + `<circle cx="${r1(cx - r * 0.25)}" cy="${r1(cy - r * 0.25)}" r="${r1(r * 0.22)}" fill="${WOOD.light}" opacity="0.7"/>`;
}

function crate(pen, x, y, s) {
    return pen.shape(rect(x, y, s, s), WOOD.light, { width: 2.2, amount: 0.3 })
        + pen.line([[x + 2, y + 2], [x + s - 2, y + s - 2]], { width: 1.6, amount: 0.2 })
        + pen.line([[x + s - 2, y + 2], [x + 2, y + s - 2]], { width: 1.6, amount: 0.2 });
}

/** Big wooden vat seen from above: staves, a ring and a sun-like centre. */
function vat(pen, cx, cy, r) {
    const spokes = circlePoints(cx, cy, r * 0.55, 10).map(([px, py]) => pen.line([[cx, cy], [px, py]], { width: 1.6, amount: 0.2, stroke: WOOD.dark }));
    return `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${WOOD.mid}" stroke="${INK}" stroke-width="${INK_WIDTH}"/>`
        + `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 0.78)}" fill="${'#b98f5f'}" stroke="${WOOD.dark}" stroke-width="2"/>`
        + spokes.join('')
        + `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 0.16)}" fill="${WOOD.light}" stroke="${INK}" stroke-width="1.6"/>`;
}

/** Round stone tower with merlons on the rim and a conical roof. */
function tower(pen, cx, cy, r, roofColors = PALETTE.red) {
    const merlons = circlePoints(cx, cy, r * 0.84, Math.max(10, Math.round(r * 0.5))).map(([px, py]) =>
        `<rect x="${r1(px - r * 0.09)}" y="${r1(py - r * 0.09)}" width="${r1(r * 0.18)}" height="${r1(r * 0.18)}" fill="${STONE.top}" stroke="${INK}" stroke-width="1.6" transform="rotate(${r1((Math.atan2(py - cy, px - cx) * 180) / Math.PI)} ${r1(px)} ${r1(py)})"/>`);
    const rays = circlePoints(cx, cy, r * 0.62, 14).map(([px, py]) => pen.line([[cx + (px - cx) * 0.25, cy + (py - cy) * 0.25], [px, py]], { width: 1.5, amount: 0.4, stroke: '#6e3e33' }));
    return pen.shape(circlePoints(cx, cy, r, 28), STONE.mid, { amount: 0.9 })
        + merlons.join('')
        + pen.shape(circlePoints(cx, cy, r * 0.66, 24), roofColors.light, { width: 2.8, amount: 0.6 })
        + pen.paint(circlePoints(cx, cy, r * 0.62, 20), roofColors.dark, 8, { length: r * 0.35, angle: 0.8, opacity: 0.4 })
        + rays.join('');
}

/** Scalloped crown of a leafy tree: bumps outward along a circle. */
function crownPath(pen, cx, cy, r, bumps) {
    const points = circlePoints(cx, cy, r * 0.88, bumps);
    let d = `M${r1(points[0][0])} ${r1(points[0][1])}`;
    for (let i = 0; i < bumps; ++i) {
        const [ax, ay] = points[i];
        const [bx, by] = points[(i + 1) % bumps];
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        const out = 1.35 + pen.jitter(0.12);
        d += ` Q${r1(cx + (mx - cx) * out)} ${r1(cy + (my - cy) * out)} ${r1(bx)} ${r1(by)}`;
    }
    return `${d} Z`;
}

function leafMarks(pen, cx, cy, r, count, color) {
    return Array.from({ length: count }, () => {
        const a = pen.random() * Math.PI * 2;
        const d = Math.sqrt(pen.random()) * r * 0.75;
        const x = cx + Math.cos(a) * d;
        const y = cy + Math.sin(a) * d;
        const s = r * 0.12;
        return `<path d="M${r1(x - s)} ${r1(y - s * 0.6)} L${r1(x)} ${r1(y)} L${r1(x + s)} ${r1(y - s * 0.6)} M${r1(x)} ${r1(y)} L${r1(x)} ${r1(y - s)}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
    }).join('');
}

/** Trees drawn as one union: first all crowns with a thick ink stroke, then all fills on top. */
function trees(pen, crowns) {
    const shapes = crowns.map(([cx, cy, r]) => ({ cx, cy, r, d: crownPath(pen, cx, cy, r, Math.max(8, Math.round(r / 4.5))) }));
    const ink = shapes.map(({ d }) => `<path d="${d}" fill="${LEAF.ink}" stroke="${LEAF.ink}" stroke-width="${INK_WIDTH * 2}" stroke-linejoin="round"/>`).join('');
    const fill = shapes.map(({ cx, cy, r, d }) => `<path d="${d}" fill="${LEAF.mid}"/>`
        + `<path d="${crownPath(pen, cx - r * 0.12, cy - r * 0.14, r * 0.62, Math.max(6, Math.round(r / 6)))}" fill="${LEAF.light}" opacity="0.55"/>`
        + leafMarks(pen, cx, cy, r, Math.round(r / 2.2), LEAF.dark)).join('');
    return ink + fill;
}

/** Irregular rock with a lighter top facet. */
function rock(pen, cx, cy, r, stretch = 1) {
    const corners = Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 + pen.jitter(0.25);
        const d = r * pen.between(0.75, 1.05);
        return [cx + Math.cos(a) * d * stretch, cy + Math.sin(a) * d];
    });
    const top = corners.map(([x, y]) => [cx - r * 0.12 + (x - cx) * 0.55, cy - r * 0.15 + (y - cy) * 0.55]);
    return pen.shape(corners, '#c9c8c2', { width: Math.max(2, Math.min(INK_WIDTH, r * 0.35)), amount: 0.4 })
        + pen.fillOnly(top, '#e6e5df')
        + pen.line(top.slice(1, 5), { width: Math.max(1.2, Math.min(2.2, r * 0.18)), amount: 0.3, stroke: '#4a4743', opacity: 0.8 });
}

/** Rocky band along an arc (cliff). from/to in radians; outer and inner radius. */
function cliffBand(pen, cx, cy, outer, inner, from, to, closed) {
    const count = Math.max(16, Math.round(((to - from) * outer) / 9));
    const ragged = (radius, amount) => circlePoints(cx, cy, radius, count, from, to)
        .map(([x, y]) => [x + pen.jitter(amount), y + pen.jitter(amount)]);
    const outerEdge = ragged(outer, 2.6);
    const innerEdge = ragged(inner, 1.6);
    const parts = [];
    if (closed) {
        const ring = `M${outerEdge.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L')} Z M${innerEdge.reverse().map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L')} Z`;
        parts.push(`<path d="${ring}" fill="${EARTH.mid}" fill-rule="evenodd" stroke="${INK}" stroke-width="${INK_WIDTH}" stroke-linejoin="round"/>`);
    } else {
        const band = [...outerEdge, ...innerEdge.reverse()];
        parts.push(`<path d="M${band.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L')} Z" fill="${EARTH.mid}" stroke="${INK}" stroke-width="${INK_WIDTH}" stroke-linejoin="round"/>`);
    }
    // Light face of the cliff and inked strata lines along the arc, with gaps.
    const strata = [0.3, 0.5, 0.72].map((share) => {
        const radius = inner + (outer - inner) * share;
        const pieces = [];
        let a = from + pen.random() * 0.2;
        while (a < to - 0.12) {
            const len = pen.between(0.18, 0.5);
            const end = Math.min(to - 0.05, a + len);
            pieces.push(pen.line(circlePoints(cx, cy, radius + pen.jitter(2), 6, a, end), { width: 2.2, amount: 1.2 }));
            a = end + pen.between(0.08, 0.25);
        }
        return pieces.join('');
    });
    const light = circlePoints(cx, cy, inner + (outer - inner) * 0.18, Math.round(count / 2), from, to)
        .map(([x, y]) => `<circle cx="${r1(x + pen.jitter(3))}" cy="${r1(y + pen.jitter(3))}" r="${r1(pen.between(1.5, 3.5))}" fill="${'#a78462'}" opacity="0.8"/>`);
    parts.push(light.join(''), strata.join(''));
    return parts.join('');
}

function fencePosts(pen, points, spacing) {
    const posts = [];
    for (let i = 0; i < points.length; ++i) {
        const [ax, ay] = points[i];
        const [bx, by] = points[(i + 1) % points.length];
        const count = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / spacing));
        for (let k = 0; k < count; ++k) {
            const t = k / count;
            posts.push(`<circle cx="${r1(ax + (bx - ax) * t)}" cy="${r1(ay + (by - ay) * t)}" r="3.2" fill="${WOOD.light}" stroke="${INK}" stroke-width="1.6"/>`);
        }
    }
    return posts.join('');
}

function dummy(pen, cx, cy) {
    return pen.line([[cx - 7, cy], [cx + 7, cy]], { width: 5, stroke: INK, amount: 0.2 })
        + pen.line([[cx - 6, cy], [cx + 6, cy]], { width: 2.6, stroke: WOOD.light, amount: 0.2 })
        + `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="4.5" ry="3.6" fill="${'#d9bf8a'}" stroke="${INK}" stroke-width="1.8"/>`;
}

function bench(pen, x, y, w, h) {
    const slats = [1, 2].map((i) => pen.line([[x + 2, y + (h * i) / 3], [x + w - 2, y + (h * i) / 3]], { width: 1.4, amount: 0.2, stroke: WOOD.dark }));
    return pen.shape(rect(x, y, w, h), WOOD.mid, { width: 2.4, amount: 0.3 }) + slats.join('');
}

/** Stone wall segment: grey body, a row of light merlons on the walkway, small buttresses on one side. */
function wallSegment(pen, x, y, length, thickness) {
    const body = rect(x, y, length, thickness);
    const count = Math.max(3, Math.round(length / (thickness * 0.9)));
    const size = thickness * 0.34;
    const merlons = Array.from({ length: count }, (_, i) => {
        const mx = x + (length / count) * (i + 0.5) - size / 2;
        return pen.shape(rect(mx, y + thickness * 0.33, size, size), STONE.top, { width: 1.8, amount: 0.25 });
    });
    const buttressCount = Math.max(1, Math.round(length / 55));
    const buttresses = Array.from({ length: buttressCount }, (_, i) => {
        const bx = x + (length / buttressCount) * (i + 0.5);
        return pen.shape([[bx - 6, y + thickness], [bx + 6, y + thickness], [bx + 4, y + thickness + 7], [bx - 4, y + thickness + 7]], STONE.dark, { width: 2.2, amount: 0.3 });
    });
    return buttresses.join('')
        + pen.shape(body, STONE.mid, { amount: 1 })
        + pen.paint(body, STONE.dark, Math.round(length / 9), { length: 7, angle: 0, opacity: 0.4 })
        + pen.line([[x + 3, y + thickness * 0.22], [x + length - 3, y + thickness * 0.22]], { width: 1.6, amount: 0.5, opacity: 0.7 })
        + merlons.join('');
}

// Stamp definitions. Every function gets a fresh Pen and returns the whole SVG document.

const BUILDING_TYPES = ['CITY', 'VILLAGE', 'RUIN'];
const OUTDOOR = ['CITY', 'VILLAGE', 'RUIN', 'BATTLEMAP'];

const STAMPS = [
    {
        key: 'hd-house-a', name: 'Haus Typ A', section: 'BUILDING', mapTypes: BUILDING_TYPES, size: [8, 16], cells: [6, 5], flag: null,
        draw: (pen) => document(pen, 160, 136,
            roof(pen, 86, 46, 42, 74, PALETTE.red)
            + roof(pen, 14, 14, 114, 44, PALETTE.red)
            + chimney(pen, 36, 22)
            + stairs(pen, 30, 60, 26, 12)),
    },
    {
        key: 'hd-house-a2', name: 'Haus Typ A (Schiefer)', section: 'BUILDING', mapTypes: BUILDING_TYPES, size: [7, 14], cells: [5, 4], flag: null,
        draw: (pen) => document(pen, 150, 104,
            roof(pen, 14, 14, 116, 56, PALETTE.slate, { kind: 'hip' })
            + chimney(pen, 98, 22)
            + stairs(pen, 56, 72, 30, 14)),
    },
    {
        key: 'hd-townhall', name: 'Rathaus', section: 'BUILDING', mapTypes: BUILDING_TYPES, size: [20, 40], cells: [14, 12], flag: 'rathaus',
        draw: (pen) => document(pen, 230, 206,
            roof(pen, 88, 44, 50, 118, PALETTE.sage, { kind: 'hip' })
            + roof(pen, 18, 16, 124, 46, PALETTE.sage)
            + roof(pen, 88, 142, 124, 46, PALETTE.sage)
            + tower(pen, 36, 36, 22, PALETTE.grey)
            + stairs(pen, 60, 92, 28, 20, 3)),
    },
    {
        key: 'hd-brewery', name: 'Brauerei', section: 'BUILDING', mapTypes: BUILDING_TYPES, size: [12, 24], cells: [8, 7], flag: 'taverne',
        draw: (pen) => document(pen, 210, 180,
            roof(pen, 40, 60, 46, 84, PALETTE.olive)
            + roof(pen, 22, 34, 110, 44, PALETTE.olive)
            + chimney(pen, 104, 42)
            + vat(pen, 160, 48, 22) + vat(pen, 168, 100, 20)
            + [[110, 132, 8], [126, 140, 8], [104, 150, 7], [142, 152, 7], [24, 150, 7], [40, 160, 7]].map(([x, y, r]) => barrel(pen, x, y, r)).join('')
            + crate(pen, 132, 112, 14) + stairs(pen, 18, 96, 22, 14, 3)),
    },
    {
        key: 'hd-smithy', name: 'Schmiede', section: 'BUILDING', mapTypes: BUILDING_TYPES, size: [8, 18], cells: [6, 5], flag: 'schmiede',
        draw: (pen) => document(pen, 190, 160,
            roof(pen, 96, 22, 38, 34, PALETTE.slate)
            + roof(pen, 18, 44, 106, 62, PALETTE.slate, { kind: 'hip' })
            + chimney(pen, 44, 52, 11)
            + `<circle cx="150" cy="112" r="20" fill="${STONE.mid}" stroke="${INK}" stroke-width="${INK_WIDTH}"/>`
            + circlePoints(150, 112, 14, 8).map(([x, y]) => pen.line([[150, 112], [x, y]], { width: 1.6, amount: 0.2, stroke: '#5d5a55' })).join('')
            + `<circle cx="150" cy="112" r="5" fill="${WOOD.mid}" stroke="${INK}" stroke-width="2"/>`
            + [[20, 122, 0.4], [34, 132, -0.3], [52, 126, 0.9], [70, 136, 0.1]].map(([x, y, a]) =>
                `<g transform="rotate(${r1((a * 180) / Math.PI)} ${x} ${y})">${pen.shape(rect(x - 9, y - 3.5, 18, 7), WOOD.light, { width: 2, amount: 0.3 })}</g>`).join('')
            + pen.shape([[110, 122], [134, 122], [130, 130], [114, 130]], '#4a4743', { width: 2.4, amount: 0.3 })),
    },
    {
        key: 'hd-hamlet', name: 'Kleine Siedlung', section: 'BUILDING', mapTypes: ['CITY', 'VILLAGE', 'RUIN'], size: [25, 60], cells: [16, 16], flag: null,
        draw: (pen) => document(pen, 250, 250,
            roof(pen, 30, 22, 74, 40, PALETTE.ochre)
            + roof(pen, 112, 16, 40, 52, PALETTE.grey, { kind: 'hip' })
            + roof(pen, 160, 26, 70, 40, PALETTE.ochre, { kind: 'hip' })
            + roof(pen, 22, 72, 40, 76, PALETTE.ochre)
            + roof(pen, 190, 76, 42, 70, PALETTE.pink)
            + roof(pen, 24, 160, 56, 66, PALETTE.grey)
            + roof(pen, 90, 178, 82, 48, PALETTE.sage, { kind: 'hip' })
            + roof(pen, 180, 156, 52, 70, PALETTE.brown)
            + `<circle cx="125" cy="118" r="12" fill="${STONE.mid}" stroke="${INK}" stroke-width="${INK_WIDTH}"/><circle cx="125" cy="118" r="6" fill="${WATER}" stroke="${INK}" stroke-width="1.6"/>`
            + barrel(pen, 92, 96, 6) + barrel(pen, 104, 104, 6) + crate(pen, 150, 138, 12)),
    },
    {
        key: 'hd-compound', name: 'Grosse geschlossene Anlage', section: 'BUILDING', mapTypes: ['CITY', 'RUIN'], size: [30, 60], cells: [20, 20], flag: null,
        draw: (pen) => {
            const court = rect(66, 66, 108, 108);
            return document(pen, 240, 250,
                pen.shape(court, EARTH.light, { amount: 0.8 })
                + pen.paint(court, '#a88b62', 26, { length: 10, angle: 0.3, spread: 1.4, opacity: 0.5 })
                + roof(pen, 22, 66, 44, 108, PALETTE.red, { marks: 'triangle' })
                + roof(pen, 174, 66, 44, 108, PALETTE.red, { marks: 'triangle' })
                + roof(pen, 22, 22, 196, 44, PALETTE.red, { kind: 'hip', marks: 'triangle' })
                + roof(pen, 22, 174, 196, 44, PALETTE.red, { kind: 'hip', marks: 'triangle' })
                + stairs(pen, 102, 218, 36, 14, 4)
                + `<circle cx="120" cy="120" r="14" fill="${STONE.light}" stroke="${INK}" stroke-width="${INK_WIDTH}"/><circle cx="120" cy="120" r="7" fill="${WATER}" stroke="${INK}" stroke-width="2"/>`
                + [[120, 101], [120, 139], [101, 120], [139, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${STONE.top}" stroke="${INK}" stroke-width="1.6"/>`).join(''));
        },
    },
    {
        key: 'hd-windmill', name: 'Windmühle', section: 'BUILDING', mapTypes: ['VILLAGE', 'RUIN'], size: [8, 20], cells: [6, 6], flag: null,
        draw: (pen) => {
            const blade = (angle) => {
                const length = 74;
                const width = 16;
                const frame = rect(0, -width / 2, length, width);
                const lattice = [16, 30, 44, 58].map((x) => pen.line([[x, -width / 2], [x, width / 2]], { width: 1.4, amount: 0.2, stroke: WOOD.dark })).join('')
                    + pen.line([[8, 0], [length, 0]], { width: 1.4, amount: 0.2, stroke: WOOD.dark });
                return `<g transform="translate(95 95) rotate(${angle})">${pen.shape(frame, WOOD.light, { width: 2.6, amount: 0.4 })}${lattice}</g>`;
            };
            return document(pen, 190, 190,
                roof(pen, 62, 62, 66, 66, PALETTE.slate, { kind: 'hip' })
                + [35, 125, 215, 305].map(blade).join('')
                + `<circle cx="95" cy="95" r="9" fill="${WOOD.mid}" stroke="${INK}" stroke-width="2.6"/><circle cx="95" cy="95" r="3" fill="${INK}"/>`);
        },
    },
    {
        key: 'hd-herb-house', name: 'Kräuterhaus', section: 'BUILDING', mapTypes: BUILDING_TYPES, size: [7, 14], cells: [5, 4], flag: 'kraeuter',
        draw: (pen) => {
            const vines = [[[20, 30], [50, 46], [70, 34], [96, 52]], [[110, 20], [104, 48], [124, 70], [118, 90]], [[30, 86], [56, 70], [84, 84]]]
                .map((line) => pen.line(line, { width: 3, stroke: LEAF.dark, amount: 2 })).join('');
            const leaves = Array.from({ length: 26 }, () => {
                const x = pen.between(16, 132);
                const y = pen.between(18, 96);
                return `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(pen.between(3, 5))}" ry="${r1(pen.between(1.8, 2.8))}" fill="${pen.random() > 0.5 ? LEAF.light : LEAF.mid}" stroke="${LEAF.ink}" stroke-width="1" transform="rotate(${r1(pen.between(0, 180))} ${r1(x)} ${r1(y)})"/>`;
            }).join('');
            const beds = [[18, 108], [58, 108]].map(([x, y]) => pen.shape(rect(x, y, 34, 16), EARTH.mid, { width: 2.2, amount: 0.3 })
                + Array.from({ length: 6 }, (_, i) => `<circle cx="${x + 5 + i * 5}" cy="${y + 5 + (i % 2) * 6}" r="2.4" fill="${LEAF.light}" stroke="${LEAF.ink}" stroke-width="0.8"/>`).join('')).join('');
            return document(pen, 156, 136, roof(pen, 14, 14, 124, 84, PALETTE.sage) + vines + leaves + beds + stairs(pen, 104, 98, 22, 12, 3));
        },
    },
    {
        key: 'hd-training-ground', name: 'Übungsplatz', section: 'STRUCTURE', mapTypes: OUTDOOR, size: [15, 40], cells: [12, 9], flag: null,
        draw: (pen) => {
            const fence = [[24, 54], [70, 16], [196, 28], [206, 150], [90, 162], [18, 128]];
            return document(pen, 230, 180,
                pen.shape(fence, 'none', { width: 2.2, amount: 0.4 })
                + fencePosts(pen, fence, 20)
                + [[90, 46], [120, 44], [150, 52], [176, 60]].map(([x, y]) => dummy(pen, x, y)).join('')
                + bench(pen, 40, 120, 34, 12) + bench(pen, 132, 132, 36, 12)
                + crate(pen, 84, 132, 11) + crate(pen, 97, 138, 9));
        },
    },
    {
        key: 'hd-wall', name: 'Mauerabschnitt', section: 'STRUCTURE', mapTypes: OUTDOOR, size: [10, 30], cells: [12, 2], flag: null,
        draw: (pen) => document(pen, 260, 64, wallSegment(pen, 10, 14, 238, 26)),
    },
    {
        key: 'hd-wall-towers', name: 'Mauer mit Türmen', section: 'STRUCTURE', mapTypes: ['CITY', 'RUIN', 'BATTLEMAP'], size: [20, 60], cells: [16, 5], flag: null,
        draw: (pen) => document(pen, 320, 120, wallSegment(pen, 60, 44, 200, 28) + tower(pen, 58, 58, 44) + tower(pen, 262, 58, 44)),
    },
    {
        key: 'hd-cave-entrance', name: 'Höhleneingang', section: 'STRUCTURE', mapTypes: ['VILLAGE', 'BATTLEMAP', 'CAVE', 'RUIN'], size: [4, 20], cells: [4, 3], flag: null,
        draw: (pen) => {
            const opening = [[64, 58], [84, 50], [106, 58], [110, 84], [88, 96], [62, 88]];
            const rails = [74, 96].map((x) => pen.line([[x, 72], [x, 124]], { width: 3, stroke: INK, amount: 0.3 })
                + pen.line([[x, 72], [x, 124]], { width: 1.6, stroke: WOOD.light, amount: 0.2 })).join('');
            const rungs = [82, 94, 106, 118].map((y) => pen.shape(rect(72, y - 2, 26, 4), WOOD.light, { width: 1.6, amount: 0.2 })).join('');
            return document(pen, 176, 136,
                cliffBand(pen, 88, 150, 112, 80, Math.PI * 1.16, Math.PI * 1.84, false)
                + pen.shape(opening, '#1d1916', { amount: 1.2 })
                + pen.shape(rect(62, 52, 46, 9), STONE.mid, { width: 2.4, amount: 0.3 })
                + rails + rungs);
        },
    },
    {
        key: 'hd-bridge', name: 'Brücke', section: 'STRUCTURE', mapTypes: OUTDOOR, size: [8, 40], cells: [10, 3], flag: null,
        draw: (pen) => {
            const deck = [[20, 22], [140, 28], [260, 22], [260, 64], [140, 58], [20, 64]];
            const planks = Array.from({ length: 22 }, (_, i) => {
                const x = 30 + i * 10.6;
                const sag = 6 * Math.sin((Math.PI * (x - 20)) / 240);
                return pen.line([[x, 24 + sag], [x + pen.jitter(1.5), 62 - sag + 4]], { width: 2.2, amount: 0.6 });
            }).join('');
            const rope = (y) => pen.line([[16, y], [80, y + 6], [140, y + 8], [200, y + 6], [264, y]], { width: 2.6, amount: 0.8 });
            return document(pen, 280, 86,
                pen.shape(deck, WOOD.light, { amount: 1 })
                + pen.paint(deck, WOOD.mid, 30, { length: 14, angle: Math.PI / 2, spread: 0.2, opacity: 0.5 })
                + planks + rope(16) + rope(68)
                + [[16, 16], [264, 16], [16, 70], [264, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${WOOD.light}" stroke="${INK}" stroke-width="2.4"/>`).join(''));
        },
    },
    {
        key: 'hd-field', name: 'Acker', section: 'STRUCTURE', mapTypes: ['VILLAGE', 'RUIN', 'BATTLEMAP'], size: [20, 80], cells: [14, 10], flag: null,
        draw: (pen) => {
            const field = rect(12, 12, 216, 156);
            const furrows = Array.from({ length: 14 }, (_, i) => pen.line([[22 + i * 15, 16], [22 + i * 15 + pen.jitter(2), 164]], { width: 2.4, stroke: EARTH.dark, amount: 1 })).join('');
            const crops = Array.from({ length: 13 }, (_, i) => Array.from({ length: 11 }, (_, k) => {
                const x = 29 + i * 15 + pen.jitter(1.5);
                const y = 22 + k * 13.5 + pen.jitter(2);
                return `<path d="M${r1(x - 4)} ${r1(y - 3)} Q${r1(x)} ${r1(y + 2)} ${r1(x + 4)} ${r1(y - 3)} M${r1(x)} ${r1(y + 3)} L${r1(x)} ${r1(y - 4)}" fill="none" stroke="#6fae4e" stroke-width="2.4" stroke-linecap="round"/>`;
            }).join('')).join('');
            return document(pen, 240, 180,
                pen.shape(field, EARTH.mid, { width: 2, amount: 0.5 })
                + pen.paint(field, '#8a6443', 40, { length: 16, angle: Math.PI / 2, spread: 0.1, opacity: 0.6 })
                + furrows + crops
                + `<path d="M12 12 H228 V168 H12 Z" fill="none" stroke="${WOOD.light}" stroke-width="1.6" stroke-dasharray="2 6"/>`, { shadow: false });
        },
    },
    {
        key: 'hd-harbour', name: 'Hafen mit Schiffen', section: 'STRUCTURE', mapTypes: ['CITY', 'VILLAGE'], size: [40, 120], cells: [24, 14], flag: null,
        draw: (pen) => {
            const pier = (x, y, w, h) => {
                const horizontal = w > h;
                const planks = Array.from({ length: Math.round((horizontal ? w : h) / 7) }, (_, i) => horizontal
                    ? pen.line([[x + 4 + i * 7, y + 3], [x + 4 + i * 7, y + h - 3]], { width: 1.4, stroke: WOOD.dark, amount: 0.4 })
                    : pen.line([[x + 3, y + 4 + i * 7], [x + w - 3, y + 4 + i * 7]], { width: 1.4, stroke: WOOD.dark, amount: 0.4 })).join('');
                const postCount = Math.max(2, Math.round((horizontal ? w : h) / 34));
                const posts = Array.from({ length: postCount }, (_, i) => {
                    const t = (i + 0.5) / postCount;
                    return horizontal
                        ? [[x + w * t, y - 1], [x + w * t, y + h + 1]]
                        : [[x - 1, y + h * t], [x + w + 1, y + h * t]];
                }).flat().map(([px, py]) => `<rect x="${r1(px - 3.5)}" y="${r1(py - 3.5)}" width="7" height="7" fill="${WOOD.light}" stroke="${INK}" stroke-width="1.8"/>`).join('');
                return pen.shape(rect(x, y, w, h), WOOD.mid, { amount: 0.7 }) + planks + posts;
            };
            const ship = (cx, top, length, width) => {
                const hull = [[cx, top], [cx + width * 0.45, top + length * 0.25], [cx + width / 2, top + length * 0.7], [cx + width * 0.3, top + length], [cx - width * 0.3, top + length], [cx - width / 2, top + length * 0.7], [cx - width * 0.45, top + length * 0.25]];
                const sails = [0.32, 0.5, 0.68].map((share) => {
                    const y = top + length * share;
                    return pen.shape([[cx - width * 0.75, y + 4], [cx, y - 5], [cx + width * 0.75, y + 4], [cx, y + 1]], SAIL, { width: 2.2, amount: 0.4 });
                }).join('');
                return pen.shape(hull, WOOD.light, { amount: 0.8 })
                    + pen.shape(hull.map(([x, y]) => [cx + (x - cx) * 0.62, top + 8 + (y - top) * 0.82]), WOOD.mid, { width: 1.8, amount: 0.4 })
                    + sails
                    + `<circle cx="${cx}" cy="${r1(top + length * 0.86)}" r="3" fill="${WOOD.dark}" stroke="${INK}" stroke-width="1.4"/>`;
            };
            const rowboat = (cx, cy) => pen.shape([[cx, cy - 11], [cx + 4, cy - 4], [cx + 4, cy + 8], [cx, cy + 11], [cx - 4, cy + 8], [cx - 4, cy - 4]], WOOD.light, { width: 1.8, amount: 0.2 })
                + pen.line([[cx - 3, cy], [cx + 3, cy]], { width: 1.2, stroke: WOOD.dark, amount: 0.1 });
            return document(pen, 340, 236,
                pier(70, 10, 26, 172) + pier(196, 10, 26, 172) + pier(70, 180, 152, 22)
                + ship(36, 24, 150, 52) + ship(146, 20, 146, 46) + ship(276, 22, 156, 50)
                + [246, 260, 274, 288, 302, 316].map((x) => rowboat(x, 214)).join('')
                + [20, 34, 48].map((x) => rowboat(x, 214)).join(''));
        },
    },
    {
        key: 'hd-cliff-arc', name: 'Klippe (Halbkreis)', section: 'TERRAIN', mapTypes: OUTDOOR, size: [10, 60], cells: [10, 6], flag: null,
        draw: (pen) => document(pen, 240, 140, cliffBand(pen, 120, 128, 108, 80, Math.PI * 1.02, Math.PI * 1.98, false)),
    },
    {
        key: 'hd-plateau', name: 'Erhöhung (rund)', section: 'TERRAIN', mapTypes: OUTDOOR, size: [15, 80], cells: [10, 10], flag: null,
        draw: (pen) => document(pen, 220, 220,
            cliffBand(pen, 110, 110, 96, 72, 0, Math.PI * 2, true)
            + pen.shape([[176, 128], [206, 140], [200, 158], [170, 146]], WOOD.light, { width: 2.4, amount: 0.3 })
            + [0.2, 0.45, 0.7].map((t) => pen.line([[176 + 30 * t - 3 * t, 128 + 12 * t], [170 + 30 * t, 146 + 12 * t]], { width: 1.6, amount: 0.2 })).join('')),
    },
    {
        key: 'hd-tree', name: 'Laubbaum', section: 'DECO', mapTypes: [], size: [4, 12], cells: [2, 2], flag: null,
        draw: (pen) => document(pen, 120, 120, trees(pen, [[58, 58, 44]])),
    },
    {
        key: 'hd-tree-small', name: 'Laubbaum (klein)', section: 'DECO', mapTypes: [], size: [2, 6], cells: [1, 1], flag: null,
        draw: (pen) => document(pen, 80, 80, trees(pen, [[38, 38, 26]])),
    },
    {
        key: 'hd-tree-group', name: 'Baumgruppe', section: 'DECO', mapTypes: [], size: [8, 25], cells: [4, 3], flag: null,
        draw: (pen) => document(pen, 200, 160, trees(pen, [[58, 92, 40], [112, 64, 44], [150, 108, 34], [92, 124, 28]])),
    },
    {
        key: 'hd-forest', name: 'Waldstück', section: 'DECO', mapTypes: ['CITY', 'VILLAGE', 'RUIN', 'BATTLEMAP'], size: [15, 60], cells: [8, 6], flag: null,
        draw: (pen) => document(pen, 260, 200, trees(pen, [[50, 70, 34], [100, 50, 36], [156, 56, 34], [210, 80, 36], [70, 130, 38], [130, 112, 40], [190, 140, 36], [120, 162, 28], [40, 166, 24]])),
    },
    {
        key: 'hd-hedge', name: 'Hecke', section: 'DECO', mapTypes: OUTDOOR, size: [3, 20], cells: [6, 1], flag: null,
        draw: (pen) => document(pen, 220, 50, trees(pen, Array.from({ length: 14 }, (_, i) => [16 + i * 14, 25 + pen.jitter(2), 11 + pen.jitter(1.5)]))),
    },
    {
        key: 'hd-hedge-corner', name: 'Hecke (Ecke)', section: 'DECO', mapTypes: OUTDOOR, size: [3, 15], cells: [4, 4], flag: null,
        draw: (pen) => document(pen, 140, 140, trees(pen, [
            ...Array.from({ length: 9 }, (_, i) => [20 + i * 13, 22 + pen.jitter(2), 11 + pen.jitter(1.5)]),
            ...Array.from({ length: 8 }, (_, i) => [22 + pen.jitter(2), 36 + i * 13, 11 + pen.jitter(1.5)]),
        ])),
    },
    {
        key: 'hd-rock', name: 'Felsen', section: 'DECO', mapTypes: [], size: [0.8, 4], cells: [1, 1], flag: null,
        draw: (pen) => document(pen, 90, 76, rock(pen, 44, 38, 30, 1.2)),
    },
    {
        key: 'hd-rocks', name: 'Felsgruppe', section: 'DECO', mapTypes: [], size: [2, 8], cells: [2, 2], flag: null,
        draw: (pen) => document(pen, 140, 120, rock(pen, 44, 46, 24, 1.1) + rock(pen, 96, 70, 20, 1.2) + rock(pen, 58, 92, 12) + rock(pen, 108, 32, 9) + rock(pen, 24, 92, 6) + rock(pen, 80, 30, 5)),
    },
    {
        key: 'hd-pebbles', name: 'Kiesel', section: 'DECO', mapTypes: [], size: [0.5, 3], cells: [1, 1], flag: null,
        draw: (pen) => document(pen, 100, 80, [[20, 24, 6], [36, 18, 4], [52, 30, 7], [72, 20, 5], [30, 50, 5], [58, 58, 6], [80, 48, 4], [44, 40, 3], [16, 62, 3]].map(([x, y, r]) => rock(pen, x, y, r)).join('')),
    },
    {
        key: 'hd-bench', name: 'Bank', section: 'DECO', mapTypes: ['CITY', 'VILLAGE', 'BATTLEMAP', 'INTERIOR'], size: [1, 2.5], cells: [1, 1], flag: null,
        draw: (pen) => document(pen, 80, 36, bench(pen, 10, 10, 60, 16)),
    },
    {
        key: 'hd-wall-piece', name: 'Mauerstück', section: 'DECO', mapTypes: OUTDOOR, size: [2, 8], cells: [3, 1], flag: null,
        draw: (pen) => {
            const blocks = Array.from({ length: 7 }, (_, i) => pen.shape(rect(10 + i * 16 + pen.jitter(1), 12 + (i % 2) * 2, 15, 16), i % 3 === 0 ? STONE.light : STONE.mid, { width: 2.4, amount: 0.5 })).join('');
            return document(pen, 136, 44, blocks);
        },
    },
];

/** FNV-1a hash of the key: every stamp gets its own fixed seed. */
function seedOf(key) {
    let hash = 0x811c9dc5;
    for (const char of key) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
    return hash;
}

export const handDrawnStamps = STAMPS.map(({ draw, ...stamp }) => ({ ...stamp, body: draw(new Pen(stamp.key, seedOf(stamp.key))) }));

// Building blocks for other stamp modules (townHouseStamps.mjs). Exporting them changes no output file.
export {
    Pen, PALETTE, INK, INK_WIDTH, STONE, WOOD, LEAF, EARTH, document, roof, chimney, stairs, ridgeTicks, eaveMarks, fencePosts, trees,
    rect, circlePoints, seedOf, r1, pts,
};
