// Procedural ground patterns. Port of the slotcar themes (slotcar-git, modules/presentation/src/track/Background.cpp,
// makePatternImage/makePatchImage). Pure functions: they compute RGBA pixels and know nothing of canvas or DOM.
// All frequencies are whole numbers per tile, so every tile repeats without a visible seam.

const TWO_PI = 2 * Math.PI;
const SQRT2 = Math.SQRT2;
const RGBA = 4;
const FULL = 255;
const HASH_MASK = 0xffff;
// Large light and dark patches repeat only after 12 pattern tiles; the eye does not see the tile.
export const PATCH_REPEAT = 12;

/** Pattern ids with their German labels, in the order of the selection. */
export const PATTERNS = [
    { id: 'plain', label: 'Einfarbig' },
    { id: 'grass', label: 'Gras' },
    { id: 'gravel', label: 'Kies' },
    { id: 'dirt', label: 'Erde' },
    { id: 'sand', label: 'Sand' },
    { id: 'snow', label: 'Schnee' },
    { id: 'water', label: 'Wasser' },
    { id: 'cobblestone', label: 'Kopfsteinpflaster' },
    { id: 'brick', label: 'Mauerwerk' },
    { id: 'tiles', label: 'Fliesen' },
    { id: 'hexagon', label: 'Sechseckfliesen' },
    { id: 'concrete', label: 'Steinplatten' },
    { id: 'asphalt', label: 'Grobputz' },
    { id: 'wood', label: 'Holzdielen' },
    { id: 'herringbone', label: 'Fischgrät-Parkett' },
    { id: 'carpet', label: 'Teppich' },
    { id: 'marble', label: 'Marmor' },
    { id: 'checker', label: 'Schachbrett' },
    { id: 'diamondPlate', label: 'Riffelblech' },
    { id: 'grid', label: 'Bauplan' },
];

export const DEFAULT_PATTERN_STYLE = Object.freeze({
    pattern: 'grass', base: '#0B7A33', accent: '#0A6B2C', tileSize: 1.6, contrast: 0.55, patches: 0.4,
});

/**
 * Ready-made styles. The first 21 come from slotcar (data/display.json), the rest are additions for fantasy maps.
 * tileSize: meters after which the pattern repeats.
 */
export const PATTERN_PRESETS = [
    { id: 'meadow', label: 'Wiese', style: { pattern: 'grass', base: '#0B7A33', accent: '#0A6B2C', tileSize: 1.6, contrast: 0.55, patches: 0.4 } },
    { id: 'night-meadow', label: 'Wiese bei Nacht', style: { pattern: 'grass', base: '#0E2A22', accent: '#0B231C', tileSize: 1.6, contrast: 0.45, patches: 0.5 } },
    { id: 'moss', label: 'Moos', style: { pattern: 'grass', base: '#4F6B2A', accent: '#3B5220', tileSize: 1.2, contrast: 0.6, patches: 0.5 } },
    { id: 'desert', label: 'Wüste', style: { pattern: 'gravel', base: '#C9A66B', accent: '#8E7046', tileSize: 1.2, contrast: 0.6, patches: 0.35 } },
    { id: 'dunes', label: 'Dünen', style: { pattern: 'sand', base: '#D8C08A', accent: '#B49660', tileSize: 1.0, contrast: 0.7, patches: 0.35 } },
    { id: 'dirt', label: 'Erde', style: { pattern: 'dirt', base: '#6B4A2E', accent: '#3E2A18', tileSize: 1.0, contrast: 0.7, patches: 0.35 } },
    { id: 'swamp', label: 'Sumpf', style: { pattern: 'dirt', base: '#4B5A3A', accent: '#2F3A24', tileSize: 1.4, contrast: 0.7, patches: 0.5 } },
    { id: 'cave-floor', label: 'Höhlenboden', style: { pattern: 'dirt', base: '#4A4540', accent: '#2B2724', tileSize: 1.2, contrast: 0.7, patches: 0.45 } },
    { id: 'snow', label: 'Schnee', style: { pattern: 'snow', base: '#F2F5F8', accent: '#B6B6CC', tileSize: 1.0, contrast: 0.7, patches: 0.35 } },
    { id: 'ice', label: 'Eis', style: { pattern: 'marble', base: '#DFEFF7', accent: '#9CC7E0', tileSize: 2.0, contrast: 0.6, patches: 0.3 } },
    { id: 'water', label: 'Wasser', style: { pattern: 'water', base: '#1D5C8C', accent: '#CFE8F5', tileSize: 1.0, contrast: 0.7, patches: 0.35 } },
    { id: 'lava', label: 'Lava', style: { pattern: 'marble', base: '#3A1A10', accent: '#FF6A00', tileSize: 2.0, contrast: 0.9, patches: 0.4 } },
    { id: 'cobblestone', label: 'Kopfsteinpflaster', style: { pattern: 'cobblestone', base: '#6F6A64', accent: '#3A3530', tileSize: 1.0, contrast: 0.7, patches: 0.35 } },
    { id: 'bricks', label: 'Backstein', style: { pattern: 'brick', base: '#9E4A32', accent: '#C9C2B4', tileSize: 2.0, contrast: 0.7, patches: 0.35 } },
    { id: 'flagstones', label: 'Steinplatten', style: { pattern: 'concrete', base: '#9C9A94', accent: '#6E6C66', tileSize: 1.0, contrast: 0.7, patches: 0.35 } },
    { id: 'stone-tiles', label: 'Steinfliesen', style: { pattern: 'tiles', base: '#8A8D91', accent: '#5F6266', tileSize: 2.0, contrast: 0.6, patches: 0.25 } },
    { id: 'light-tiles', label: 'Helle Fliesen', style: { pattern: 'tiles', base: '#FFFFF0', accent: '#A8A09F', tileSize: 2.0, contrast: 0.6, patches: 0.25 } },
    { id: 'hexagon', label: 'Sechseckfliesen', style: { pattern: 'hexagon', base: '#C8C2B6', accent: '#6B655C', tileSize: 1.0, contrast: 0.7, patches: 0.35 } },
    { id: 'rough', label: 'Grobputz', style: { pattern: 'asphalt', base: '#3A3A3C', accent: '#9A9A96', tileSize: 1.0, contrast: 0.7, patches: 0.35 } },
    { id: 'planks', label: 'Holzdielen', style: { pattern: 'wood', base: '#9C6B3E', accent: '#5E3B1F', tileSize: 2.4, contrast: 0.6, patches: 0.2 } },
    { id: 'parquet', label: 'Parkett', style: { pattern: 'herringbone', base: '#A8743E', accent: '#5E3B1C', tileSize: 2.0, contrast: 0.7, patches: 0.35 } },
    { id: 'red-carpet', label: 'Roter Teppich', style: { pattern: 'carpet', base: '#6B2E3A', accent: '#4A1F28', tileSize: 2.75, contrast: 0.7, patches: 0.35 } },
    { id: 'marble', label: 'Marmor', style: { pattern: 'marble', base: '#E8E4DE', accent: '#595959', tileSize: 1.5, contrast: 0.7, patches: 0.35 } },
    { id: 'checker', label: 'Schachbrett', style: { pattern: 'checker', base: '#E8E8E8', accent: '#202020', tileSize: 1.0, contrast: 0.7, patches: 0.35 } },
    { id: 'metal', label: 'Riffelblech', style: { pattern: 'diamondPlate', base: '#8C9096', accent: '#D8DCE0', tileSize: 1.0, contrast: 0.7, patches: 0.35 } },
    { id: 'blueprint', label: 'Bauplan', style: { pattern: 'grid', base: '#1B3A63', accent: '#9CC2EE', tileSize: 2.75, contrast: 0.7, patches: 0.35 } },
    { id: 'parchment', label: 'Pergament', style: { pattern: 'plain', base: '#E8D9B0', accent: '#C9B27C', tileSize: 1.0, contrast: 0.3, patches: 0.5 } },
    // Landscape around settlements (generator): light ground of the built-up area, fields, pasture, forest canopy.
    { id: 'village-ground', label: 'Dorfboden', style: { pattern: 'grass', base: '#A3B07A', accent: '#97A46F', tileSize: 3.0, contrast: 0.3, patches: 0.45 } },
    { id: 'town-ground', label: 'Stadtboden', style: { pattern: 'gravel', base: '#ADA68C', accent: '#8F8872', tileSize: 2.0, contrast: 0.35, patches: 0.4 } },
    { id: 'field-wheat', label: 'Kornfeld', style: { pattern: 'grass', base: '#D4BD6C', accent: '#BFA55A', tileSize: 5.0, contrast: 0.6, patches: 0.3 } },
    { id: 'field-plowed', label: 'Gepflügter Acker', style: { pattern: 'wood', base: '#8E6F52', accent: '#6F553D', tileSize: 6.0, contrast: 0.45, patches: 0.3 } },
    { id: 'field-green', label: 'Grünes Feld', style: { pattern: 'grass', base: '#86A659', accent: '#739249', tileSize: 5.0, contrast: 0.55, patches: 0.35 } },
    { id: 'pasture', label: 'Weide', style: { pattern: 'grass', base: '#6C9A4B', accent: '#5E8A41', tileSize: 3.0, contrast: 0.4, patches: 0.5 } },
    { id: 'forest', label: 'Wald (Kronen)', style: { pattern: 'cobblestone', base: '#3F6C38', accent: '#22401E', tileSize: 4.0, contrast: 0.6, patches: 0.5 } },
];

// Fixed, platform independent random value per grid point (the same pattern on every device).
export function hash(x, y, seed) {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2246822519)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    h = (h ^ (h >>> 16)) >>> 0;
    return (h & HASH_MASK) / HASH_MASK;
}

const wrapIndex = (i, period) => ((i % period) + period) % period;
const smooth = (t) => t * t * (3 - 2 * t);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// Smooth edge: 0 up to edge0, 1 from edge1 on (like GLSL smoothstep).
export function smoothStep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
}

// Periodic value noise 0..1: a grid with period cells, wrapping around, so it tiles without seams.
export function valueNoise(u, v, period, seed) {
    const x = u * period;
    const y = v * period;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const sx = smooth(x - x0);
    const sy = smooth(y - y0);
    const a = hash(wrapIndex(x0, period), wrapIndex(y0, period), seed);
    const b = hash(wrapIndex(x0 + 1, period), wrapIndex(y0, period), seed);
    const c = hash(wrapIndex(x0, period), wrapIndex(y0 + 1, period), seed);
    const d = hash(wrapIndex(x0 + 1, period), wrapIndex(y0 + 1, period), seed);
    const top = a + (b - a) * sx;
    return top + ((c + (d - c) * sx) - top) * sy;
}

// Several octaves (fine and coarse), result 0..1.
export function fractalNoise(u, v, period, octaves, seed) {
    let sum = 0;
    let weight = 1;
    let total = 0;
    for (let octave = 0; octave < octaves; ++octave) {
        sum += valueNoise(u, v, period << octave, seed + octave) * weight;
        total += weight;
        weight *= 0.5;
    }
    return sum / total;
}

// Cell noise (Voronoi), periodic: one random point per cell. nearest/second: distance to the nearest and second
// nearest point (in cells); cell: random value of the nearest cell.
export function voronoi(u, v, period, seed, jitter) {
    const x = u * period;
    const y = v * period;
    const cx = Math.floor(x);
    const cy = Math.floor(y);
    const result = { nearest: 10, second: 10, cell: 0 };
    for (let dy = -1; dy <= 1; ++dy) {
        for (let dx = -1; dx <= 1; ++dx) {
            const gx = wrapIndex(cx + dx, period);
            const gy = wrapIndex(cy + dy, period);
            const px = cx + dx + 0.5 + jitter * (hash(gx, gy, seed) - 0.5);
            const py = cy + dy + 0.5 + jitter * (hash(gx, gy, seed + 1) - 0.5);
            const distance = Math.hypot(px - x, py - y);
            if (distance < result.nearest) {
                result.second = result.nearest;
                result.nearest = distance;
                result.cell = hash(gx, gy, seed + 2);
            } else if (distance < result.second) {
                result.second = distance;
            }
        }
    }
    return result;
}

/** "#RRGGBB" -> { r, g, b, a }. Unknown text gives magenta, like the slotcar fallback. */
export function parseColor(text) {
    const match = /^#?([0-9a-f]{6})$/i.exec(String(text ?? '').trim());
    if (!match) return { r: FULL, g: 0, b: FULL, a: FULL };
    const value = parseInt(match[1], 16);
    return { r: (value >> 16) & FULL, g: (value >> 8) & FULL, b: value & FULL, a: FULL };
}

export function mix(a, b, t) {
    const weight = clamp(t, 0, 1);
    const channel = (x, y) => Math.round(x + (y - x) * weight);
    return { r: channel(a.r, b.r), g: channel(a.g, b.g), b: channel(a.b, b.b), a: channel(a.a, b.a) };
}

// Changes the brightness by factor (1 = same).
export function shade(color, factor) {
    const channel = (x) => clamp(Math.round(x * factor), 0, FULL);
    return { r: channel(color.r), g: channel(color.g), b: channel(color.b), a: color.a };
}

const WHITE = { r: FULL, g: FULL, b: FULL, a: FULL };

// One function per pattern: colour of the pixel at (u, v) in 0..1.
const PAINTERS = {
    plain: ({ base }) => base,

    grass: ({ base, accent, contrast }, u, v) => {
        // Four mown stripes per tile (soft), fine blades (stretched in v) and noise.
        const stripe = 0.5 + 0.5 * Math.sin(u * TWO_PI * 4);
        const softStripe = clamp((stripe - 0.5) * 3 + 0.5, 0, 1);
        const blades = valueNoise(u * 4, v, 64, 11) * 0.6 + valueNoise(u, v, 128, 12) * 0.4;
        const clumps = fractalNoise(u, v, 8, 3, 13);
        const color = mix(base, accent, softStripe * contrast);
        return shade(color, 1 + contrast * (0.22 * (blades - 0.5) + 0.25 * (clumps - 0.5)));
    },

    gravel: ({ base, accent, contrast }, u, v) => {
        const grain = hash(Math.floor(u * 192), Math.floor(v * 192), 21);
        const pebbles = fractalNoise(u, v, 32, 2, 22);
        const dark = clamp((pebbles - 0.62) * 6, 0, 1);
        return shade(mix(base, accent, dark * contrast), 1 + contrast * 0.35 * (grain - 0.5));
    },

    wood: ({ base, accent, contrast }, u, v) => {
        // 8 planks per tile across v, staggered joints, grain along u, joints in accent.
        const planks = 8;
        const row = v * planks;
        const plank = Math.floor(row);
        const across = row - plank;
        const shift = hash(plank, 0, 31);
        const along = ((u + shift) % 1) * 2;
        const alongInPlank = along - Math.floor(along);
        const piece = Math.floor(along);
        if (across < 0.04 || alongInPlank < 0.008) return mix(base, accent, 0.85);
        const tone = hash(plank, piece, 32);
        const grainNoise = valueNoise(u, v, 32, 33);
        const grain = 0.5 + 0.5 * Math.sin((v * planks * 22 + grainNoise * 6) * Math.PI);
        const color = mix(base, accent, contrast * (0.25 * tone + 0.35 * grain));
        return shade(color, 1 + contrast * 0.15 * (tone - 0.5));
    },

    tiles: ({ base, accent, contrast }, u, v) => {
        const tiles = 4;
        const x = u * tiles;
        const y = v * tiles;
        if (x - Math.floor(x) < 0.03 || y - Math.floor(y) < 0.03) return accent;
        const tone = hash(Math.floor(x), Math.floor(y), 41);
        const noise = valueNoise(u, v, 64, 42);
        return shade(base, 1 + contrast * (0.12 * (tone - 0.5) + 0.08 * (noise - 0.5)));
    },

    asphalt: ({ base, accent, contrast }, u, v) => {
        const grain = hash(Math.floor(u * 256), Math.floor(v * 256), 61);
        const coarse = fractalNoise(u, v, 16, 3, 62);
        const chip = hash(Math.floor(u * 128), Math.floor(v * 128), 63);
        const color = chip > 0.97 ? mix(base, accent, 0.4 + 0.6 * contrast) : base;
        return shade(color, 1 + contrast * (0.30 * (grain - 0.5) + 0.25 * (coarse - 0.5)));
    },

    concrete: ({ base, accent, contrast }, u, v) => {
        const slabs = 2;
        const x = u * slabs;
        const y = v * slabs;
        if (x - Math.floor(x) < 0.008 || y - Math.floor(y) < 0.008) return mix(base, accent, 0.9);
        const slab = hash(Math.floor(x), Math.floor(y), 71);
        const stains = fractalNoise(u, v, 4, 4, 72);
        const pore = hash(Math.floor(u * 320), Math.floor(v * 320), 73);
        let color = mix(base, accent, contrast * 0.45 * smoothStep(0.55, 0.8, stains));
        if (pore > 0.985) color = shade(color, 1 - 0.35 * contrast);
        return shade(color, 1 + contrast * (0.10 * (slab - 0.5) + 0.12 * (fractalNoise(u, v, 64, 2, 74) - 0.5)));
    },

    brick: ({ base, accent, contrast }, u, v) => {
        // Stretcher bond: 8 rows, 4 bricks per row, every second row shifted by half a brick.
        const rows = 8;
        const perRow = 4;
        const y = v * rows;
        const row = Math.floor(y);
        const x = u * perRow + (row % 2 === 1 ? 0.5 : 0);
        const brick = wrapIndex(Math.floor(x), perRow);
        const fx = x - Math.floor(x);
        const fy = y - row;
        if (fy < 0.10 || fx < 0.05) return accent;
        const tone = hash(brick, row, 81);
        const surface = valueNoise(u, v, 96, 82);
        const color = shade(base, 1 + contrast * (0.35 * (tone - 0.5) + 0.15 * (surface - 0.5)));
        // Lower edge a little darker: the bricks look raised.
        return shade(color, 1 - contrast * 0.25 * smoothStep(0.80, 1.0, fy));
    },

    cobblestone: ({ base, accent, contrast }, u, v) => {
        const cell = voronoi(u, v, 10, 91, 0.8);
        if (cell.second - cell.nearest < 0.08) return mix(base, accent, 0.9);
        const dome = 1 - smoothStep(0.1, 0.7, cell.nearest);
        const surface = valueNoise(u, v, 128, 92);
        return shade(base, 1 + contrast * (0.35 * (cell.cell - 0.5) + 0.25 * (dome - 0.5) + 0.12 * (surface - 0.5)));
    },

    sand: ({ base, accent, contrast }, u, v) => {
        const warp = fractalNoise(u, v, 4, 2, 101);
        const ripple = 0.5 + 0.5 * Math.sin(TWO_PI * (12 * v + 2 * u + 1.5 * warp));
        const grain = hash(Math.floor(u * 256), Math.floor(v * 256), 102);
        return shade(mix(base, accent, contrast * 0.6 * (1 - ripple)), 1 + contrast * 0.12 * (grain - 0.5));
    },

    water: ({ base, accent, contrast }, u, v) => {
        const warp = fractalNoise(u, v, 4, 3, 111);
        const a = Math.sin(TWO_PI * (6 * u + 3 * v + 2 * warp));
        const b = Math.sin(TWO_PI * (-4 * u + 7 * v + 1.5 * warp));
        const height = 0.5 + 0.25 * (a + b);
        const crest = smoothStep(0.78, 0.95, height);
        return mix(shade(base, 1 + contrast * 0.30 * (height - 0.5)), accent, contrast * crest);
    },

    snow: ({ base, accent, contrast }, u, v) => {
        const drift = fractalNoise(u, v, 4, 4, 121);
        const sparkle = hash(Math.floor(u * 256), Math.floor(v * 256), 122);
        const color = mix(base, accent, contrast * smoothStep(0.45, 0.85, drift));
        return sparkle > 0.992 ? mix(color, { ...WHITE, a: color.a }, 0.8) : color;
    },

    carpet: ({ base, accent, contrast }, u, v) => {
        const loops = 128;
        const lx = u * loops;
        const ly = v * loops;
        const fx = lx - Math.floor(lx) - 0.5;
        const fy = ly - Math.floor(ly) - 0.5;
        const loop = 1 - clamp(Math.sqrt(fx * fx + fy * fy) * 2, 0, 1);
        const tone = hash(Math.floor(lx), Math.floor(ly), 131);
        const wear = fractalNoise(u, v, 4, 3, 132);
        const color = mix(base, accent, contrast * 0.5 * smoothStep(0.5, 0.8, wear));
        return shade(color, 1 + contrast * (0.25 * (loop - 0.5) + 0.15 * (tone - 0.5)));
    },

    checker: ({ base, accent, contrast }, u, v) => {
        const fields = 4;
        const even = (Math.floor(u * fields) + Math.floor(v * fields)) % 2 === 0;
        const color = even ? base : mix(base, accent, 0.4 + 0.6 * contrast);
        return shade(color, 1 + contrast * 0.06 * (valueNoise(u, v, 64, 141) - 0.5));
    },

    hexagon: ({ base, accent, contrast }, u, v) => {
        // 7 columns x 8 rows (slightly squeezed so that the tile repeats). Joint where two centres are almost equal.
        const columns = 7;
        const rows = 8;
        const x = u * columns;
        const y = v * rows;
        const row0 = Math.floor(y);
        let nearest = 10;
        let second = 10;
        let tone = 0;
        for (let r = row0 - 1; r <= row0 + 1; ++r) {
            const shift = wrapIndex(r, rows) % 2 === 1 ? 0.5 : 0;
            const col0 = Math.floor(x - shift);
            for (let c = col0 - 1; c <= col0 + 1; ++c) {
                const distance = Math.hypot(c + 0.5 + shift - x, (r + 0.5 - y) * 1.15);
                if (distance < nearest) {
                    second = nearest;
                    nearest = distance;
                    tone = hash(wrapIndex(c, columns), wrapIndex(r, rows), 151);
                } else if (distance < second) {
                    second = distance;
                }
            }
        }
        if (second - nearest < 0.06) return accent;
        return shade(base, 1 + contrast * (0.25 * (tone - 0.5) + 0.08 * (valueNoise(u, v, 64, 152) - 0.5)));
    },

    herringbone: ({ base, accent, contrast }, u, v) => {
        // Planks of 2 x 1 cells in a grid of 8. Cell (i, j), d = (i - j) mod 4: d 0/1 = left/right half of a lying
        // plank, d 3/2 = lower/upper half of a standing plank.
        const cells = 8;
        const gap = 0.04;
        const x = u * cells;
        const y = v * cells;
        const i = Math.floor(x);
        const j = Math.floor(y);
        const fx = x - i;
        const fy = y - j;
        const d = wrapIndex(i - j, 4);
        const lying = d <= 1;
        let joint;
        let plankX = i;
        let plankY = j;
        let along;
        if (lying) {
            joint = fy < gap || fy > 1 - gap || (d === 0 && fx < gap) || (d === 1 && fx > 1 - gap);
            plankX = d === 1 ? i - 1 : i;
            along = (d === 1 ? 1 : 0) + fx;
        } else {
            joint = fx < gap || fx > 1 - gap || (d === 3 && fy < gap) || (d === 2 && fy > 1 - gap);
            plankY = d === 2 ? j - 1 : j;
            along = (d === 2 ? 1 : 0) + fy;
        }
        if (joint) return mix(base, accent, 0.85);
        const tone = hash(wrapIndex(plankX, cells), wrapIndex(plankY, cells), 161);
        const acrossPlank = lying ? fy : fx;
        const grain = 0.5 + 0.5 * Math.sin((acrossPlank * 9 + along * 0.7 + tone * 5) * Math.PI);
        const color = mix(base, accent, contrast * (0.30 * tone + 0.25 * grain));
        return shade(color, 1 + contrast * 0.12 * (tone - 0.5));
    },

    dirt: ({ base, accent, contrast }, u, v) => {
        const clumps = fractalNoise(u, v, 8, 4, 171);
        const stones = voronoi(u, v, 24, 172, 0.9);
        const grain = hash(Math.floor(u * 256), Math.floor(v * 256), 173);
        let color = mix(base, accent, contrast * smoothStep(0.4, 0.75, clumps));
        if (stones.nearest < 0.28 && stones.cell > 0.6) {
            const stone = 1 - smoothStep(0.18, 0.28, stones.nearest);
            color = mix(color, shade(base, 1.7), contrast * 0.8 * stone);
        }
        return shade(color, 1 + contrast * 0.20 * (grain - 0.5));
    },

    diamondPlate: ({ base, accent, contrast }, u, v) => {
        const cells = 10;
        const x = u * cells;
        const y = v * cells;
        const i = Math.floor(x);
        const j = Math.floor(y);
        const fx = x - i - 0.5;
        const fy = y - j - 0.5;
        const sign = (i + j) % 2 === 0 ? 1 : -1;
        const along = (fx + sign * fy) * SQRT2 * 0.5;
        const across = (fx - sign * fy) * SQRT2 * 0.5;
        const shape = Math.abs(along) / 0.42 + Math.abs(across) / 0.09;
        const brushed = valueNoise(u * 8, v, 256, 181);
        const color = shade(base, 1 + contrast * 0.15 * (brushed - 0.5));
        if (shape >= 1) return color;
        // Light from the upper left: one flank light (accent), the other dark.
        return across * sign < 0 ? mix(color, accent, contrast * 0.8) : shade(color, 1 - 0.35 * contrast);
    },

    grid: ({ base, accent, contrast }, u, v) => {
        const line = (t, count, width) => {
            const f = t * count;
            return Math.min(f - Math.floor(f), Math.ceil(f) - f) / count < width;
        };
        if (line(u, 2, 0.004) || line(v, 2, 0.004)) return mix(base, accent, 0.5 + 0.5 * contrast);
        if (line(u, 10, 0.0015) || line(v, 10, 0.0015)) return mix(base, accent, 0.5 * contrast);
        return shade(base, 1 + contrast * 0.05 * (valueNoise(u, v, 32, 191) - 0.5));
    },

    marble: ({ base, accent, contrast }, u, v) => {
        const turbulence = fractalNoise(u, v, 4, 5, 201);
        const wave = Math.sin(TWO_PI * (3 * u + 2 * v + 3 * turbulence));
        const vein = 1 - smoothStep(0, 0.12, Math.abs(wave));
        const cloud = fractalNoise(u, v, 8, 3, 202);
        return mix(shade(base, 1 + contrast * 0.12 * (cloud - 0.5)), accent, contrast * vein);
    },
};

export const isKnownPattern = (id) => Object.hasOwn(PAINTERS, id);

/** Style with all fields; unknown pattern ids become "plain". */
export function normalizeStyle(style = {}) {
    const merged = { ...DEFAULT_PATTERN_STYLE, ...style };
    return {
        pattern: isKnownPattern(merged.pattern) ? merged.pattern : 'plain',
        base: merged.base,
        accent: merged.accent,
        tileSize: Math.max(0.05, Number(merged.tileSize) || DEFAULT_PATTERN_STYLE.tileSize),
        contrast: clamp(Number(merged.contrast) || 0, 0, 1),
        patches: clamp(Number(merged.patches) || 0, 0, 1),
    };
}

/** Colour of one pixel; (u, v) in 0..1 inside the tile. */
export function patternColorAt(style, u, v) {
    const normalized = normalizeStyle(style);
    const colors = { base: parseColor(normalized.base), accent: parseColor(normalized.accent), contrast: normalized.contrast };
    return PAINTERS[normalized.pattern](colors, u, v);
}

/** RGBA pixels of a seamless tile, size x size. */
export function renderPatternPixels(style, size) {
    const normalized = normalizeStyle(style);
    const colors = { base: parseColor(normalized.base), accent: parseColor(normalized.accent), contrast: normalized.contrast };
    const paint = normalized.contrast > 0 ? PAINTERS[normalized.pattern] : PAINTERS.plain;
    const pixels = new Uint8ClampedArray(size * size * RGBA);
    const inverse = 1 / size;
    for (let y = 0; y < size; ++y) {
        for (let x = 0; x < size; ++x) {
            const color = paint(colors, (x + 0.5) * inverse, (y + 0.5) * inverse);
            const offset = (y * size + x) * RGBA;
            pixels[offset] = color.r;
            pixels[offset + 1] = color.g;
            pixels[offset + 2] = color.b;
            pixels[offset + 3] = color.a;
        }
    }
    return pixels;
}

/** Large light and dark patches (white or black with alpha), seamless. Empty when patches is 0. */
export function renderPatchPixels(style, size) {
    const strength = normalizeStyle(style).patches;
    const pixels = new Uint8ClampedArray(size * size * RGBA);
    if (strength <= 0) return pixels;
    const inverse = 1 / size;
    for (let y = 0; y < size; ++y) {
        for (let x = 0; x < size; ++x) {
            const n = fractalNoise((x + 0.5) * inverse, (y + 0.5) * inverse, 4, 3, 51) - 0.5;
            const alpha = Math.floor(clamp(Math.abs(n) * 2 * strength * 0.45, 0, 1) * FULL);
            const offset = (y * size + x) * RGBA;
            const level = n < 0 ? 0 : FULL;
            pixels[offset] = level;
            pixels[offset + 1] = level;
            pixels[offset + 2] = level;
            pixels[offset + 3] = alpha;
        }
    }
    return pixels;
}

/** Stable text key of a style, for caches of rendered tiles. */
export const styleKey = (style) => {
    const s = normalizeStyle(style);
    return `${s.pattern}|${s.base}|${s.accent}|${s.contrast}|${s.patches}`;
};
