// A brush tip as the import produces it: a grey mask (0 = no paint, 255 = full paint), independent of the format.
// The editor colours the tip with the colour of the stroke.

export const MAX_TIP_SIDE = 512;
const RGBA = 4;
const FULL = 255;
// Fully opaque pictures: the border tells the background (white paper or black like Procreate shapes).
const OPAQUE_ALPHA = 250;
const MOSTLY_OPAQUE = 0.98;

/** { name, width, height, mask: Uint8Array(width * height), spacing: fraction of the tip size or null } */
export function createTip(name, width, height, mask, spacing = null) {
    return { name: name ?? '', width, height, mask, spacing };
}

const luminance = (r, g, b) => Math.round(0.299 * r + 0.587 * g + 0.114 * b);

/**
 * Mask of a picture (RGBA). A picture with transparency: the alpha channel is the mask.
 * An opaque picture: the darker or lighter side paints, depending on the border (the background).
 */
export function maskFromRgba(rgba, width, height) {
    const count = width * height;
    let opaque = 0;
    for (let i = 0; i < count; ++i) if (rgba[i * RGBA + 3] >= OPAQUE_ALPHA) ++opaque;
    const mask = new Uint8Array(count);
    if (opaque / count < MOSTLY_OPAQUE) {
        for (let i = 0; i < count; ++i) mask[i] = rgba[i * RGBA + 3];
        return mask;
    }
    const darkBackground = borderLuminance(rgba, width, height) < FULL / 2;
    for (let i = 0; i < count; ++i) {
        const value = luminance(rgba[i * RGBA], rgba[i * RGBA + 1], rgba[i * RGBA + 2]);
        mask[i] = darkBackground ? value : FULL - value;
    }
    return mask;
}

function borderLuminance(rgba, width, height) {
    let sum = 0;
    let count = 0;
    const add = (x, y) => {
        const offset = (y * width + x) * RGBA;
        sum += luminance(rgba[offset], rgba[offset + 1], rgba[offset + 2]);
        ++count;
    };
    for (let x = 0; x < width; ++x) {
        add(x, 0);
        add(x, height - 1);
    }
    for (let y = 1; y < height - 1; ++y) {
        add(0, y);
        add(width - 1, y);
    }
    return count === 0 ? FULL : sum / count;
}

/** True when the mask paints nothing (an empty tip is an import error). */
export const isEmptyMask = (mask) => !mask.some((value) => value > 0);

/** RGBA pixels of a tip for the upload: white with the mask as alpha. */
export function tipToRgba(tip) {
    const rgba = new Uint8ClampedArray(tip.width * tip.height * RGBA);
    tip.mask.forEach((value, i) => {
        rgba[i * RGBA] = FULL;
        rgba[i * RGBA + 1] = FULL;
        rgba[i * RGBA + 2] = FULL;
        rgba[i * RGBA + 3] = value;
    });
    return rgba;
}

/**
 * Generated tip of an "auto brush" (Krita): circle or rectangle with soft edge.
 * fade 0 = hard edge, 1 = soft from the centre on.
 */
export function generatedTip(name, { diameter, ratio = 1, fade = 0.5, shape = 'circle' }) {
    const width = Math.max(1, Math.min(MAX_TIP_SIDE, Math.round(diameter)));
    const height = Math.max(1, Math.min(MAX_TIP_SIDE, Math.round(diameter * ratio)));
    const mask = new Uint8Array(width * height);
    const hard = 1 - Math.min(Math.max(fade, 0), 1);
    for (let y = 0; y < height; ++y) {
        for (let x = 0; x < width; ++x) {
            const dx = ((x + 0.5) / width) * 2 - 1;
            const dy = ((y + 0.5) / height) * 2 - 1;
            const distance = shape === 'rect' ? Math.max(Math.abs(dx), Math.abs(dy)) : Math.hypot(dx, dy);
            let value = 0;
            if (distance <= hard) value = 1;
            else if (distance < 1) value = (1 - distance) / (1 - hard);
            mask[y * width + x] = Math.round(value * FULL);
        }
    }
    return createTip(name, width, height, mask);
}
