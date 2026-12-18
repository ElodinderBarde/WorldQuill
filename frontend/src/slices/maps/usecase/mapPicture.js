import { isLevelHidden } from './levels.js';
import { LAYER_KIND, VISIBILITY } from './mapDocument.js';

// Pictures of the whole map. Preview: small PNG for the map list (autosave).
// Layer: one picture per layer of a live map for the place map of the world slice. WebP keeps the transparent layer
// pictures small; a browser without WebP encoding gives PNG, the backend accepts both.
export const MAP_PICTURE = {
    PREVIEW: { widthPixels: 480, mimeType: 'image/png' },
    LAYER: { longSidePixels: 4096, mimeType: 'image/webp', quality: 0.85 },
};

/** Key of the ground picture (background pattern of the map) among the layer pictures. */
export const BACKGROUND_KEY = 'background';
const PICTURE_KINDS = new Set([LAYER_KIND.TERRAIN, LAYER_KIND.OBJECTS]);

/** Pixel ratio for Konva toBlob: the map area (width x height in stage pixels) becomes the wanted picture size. */
export function pictureRatio(picture, width, height) {
    return picture.longSidePixels != null ? picture.longSidePixels / Math.max(width, height) : picture.widthPixels / width;
}

/**
 * Layer pictures of a document, bottom first: the ground, then every terrain or object layer with elements.
 * Notes stay in the editor; the grid is drawn by the place map itself. Hidden layers, layers of a hidden level and
 * layers on other height levels (sewers, upper floors) are hidden by default on the place map; the user can show them there.
 */
export function pictureLayersOf(document) {
    const layers = document.layers
        .filter((layer) => PICTURE_KINDS.has(layer.kind) && layer.elements.length > 0)
        .map((layer) => ({
            key: layer.id,
            name: layer.name,
            kind: layer.kind,
            level: layer.level,
            hiddenByDefault: layer.visibility === VISIBILITY.HIDDEN || layer.level !== 0 || isLevelHidden(document.levels, layer.level),
        }));
    return [{ key: BACKGROUND_KEY, name: 'Untergrund', kind: 'BACKGROUND', level: 0, hiddenByDefault: false }, ...layers];
}
