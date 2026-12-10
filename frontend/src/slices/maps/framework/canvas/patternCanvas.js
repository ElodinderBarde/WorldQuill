// Canvas tiles of the procedural patterns (usecase/patterns). Computing a tile costs some milliseconds, so every
// style is computed once per size and kept.

import { renderPatchPixels, renderPatternPixels, styleKey } from '../../usecase/patterns/backgroundPatterns.js';

export const TILE_PIXELS = 256;
export const PREVIEW_PIXELS = 96;
const PATCH_PIXELS = 64;
const MAX_CACHED = 64;

const tiles = new Map();

function toCanvas(pixels, size) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    canvas.getContext('2d').putImageData(new ImageData(pixels, size, size), 0, 0);
    return canvas;
}

function cached(key, create) {
    if (!tiles.has(key)) {
        if (tiles.size >= MAX_CACHED) tiles.delete(tiles.keys().next().value);
        tiles.set(key, create());
    }
    return tiles.get(key);
}

/** Seamless tile of the pattern, size x size pixels. */
export const patternTile = (style, size = TILE_PIXELS) =>
    cached(`p|${size}|${styleKey(style)}`, () => toCanvas(renderPatternPixels(style, size), size));

/** Light and dark patches of the style, or null without patches. */
export function patchTile(style) {
    if (!(style.patches > 0)) return null;
    return cached(`s|${styleKey(style)}`, () => toCanvas(renderPatchPixels(style, PATCH_PIXELS), PATCH_PIXELS));
}

/** Data URL of a small preview (wizard gallery, layer panel). */
export const patternPreviewUrl = (style) => cached(`u|${styleKey(style)}`, () => patternTile(style, PREVIEW_PIXELS).toDataURL());
