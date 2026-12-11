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

// Canvas patterns per drawing context: creating a pattern every frame for every road costs time; a pattern belongs
// to the context that made it, so the cache is per context (scene canvas, export canvas).
const patternsByContext = new WeakMap();

/** Repeating pattern of the style for the native 2D context, cached. The caller sets its transform before use. */
export function contextPattern(context, style) {
    if (!patternsByContext.has(context)) patternsByContext.set(context, new Map());
    const patterns = patternsByContext.get(context);
    const key = styleKey(style);
    if (!patterns.has(key)) {
        if (patterns.size >= MAX_CACHED) patterns.delete(patterns.keys().next().value);
        patterns.set(key, context.createPattern(patternTile(style), 'repeat'));
    }
    return patterns.get(key);
}
