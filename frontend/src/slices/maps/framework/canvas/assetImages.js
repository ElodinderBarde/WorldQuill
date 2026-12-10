// Pictures of assets for the canvas and the library. One HTMLImageElement per asset revision, loaded once over
// apiClient (with token) and kept as object URL. Brush tips are additionally tinted per colour.

import { getMapAssetFile, getMapAssetThumbnail } from '../api/mapAssetGateway.js';

const images = new Map();
const thumbnails = new Map();
// Tinted tips per source picture. The picture itself is the key: an SVG tip is a canvas without src, and a key
// from src gave all SVG brushes the same tip.
const tintedByImage = new WeakMap();
const MAX_COLORS_PER_TIP = 50;
// SVG pictures are rasterised once: the browser would otherwise rasterise the vector on every frame, which makes
// maps with thousands of stamps slow. 512 px keep stamps sharp up to a large zoom.
const SVG_RASTER_PIXELS = 512;
const SVG_TYPE = 'image/svg+xml';

function rasterise(image) {
    const width = image.naturalWidth || SVG_RASTER_PIXELS;
    const height = image.naturalHeight || SVG_RASTER_PIXELS;
    const scale = SVG_RASTER_PIXELS / Math.max(width, height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
}

function loadImage(blob) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(blob);
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Bild nicht lesbar'));
        };
        image.src = url;
    });
}

/** Promise of the picture of an asset (current revision as given in the DTO): an image, or a canvas for SVG. */
export function assetImage(asset) {
    const key = `${asset.id}@${asset.revision}`;
    if (!images.has(key)) {
        const promise = getMapAssetFile(asset.id, asset.revision)
            .then(async (blob) => {
                const image = await loadImage(blob);
                return blob.type === SVG_TYPE || asset.fileType === 'SVG' ? rasterise(image) : image;
            });
        // A failed load may be tried again later (e.g. after the server was down).
        promise.catch(() => images.delete(key));
        images.set(key, promise);
    }
    return images.get(key);
}

/** Object URL of the thumbnail for <img>. */
export function assetThumbnailUrl(asset) {
    const key = `${asset.id}@${asset.revision}`;
    if (!thumbnails.has(key)) {
        const promise = getMapAssetThumbnail(asset.id).then((blob) => URL.createObjectURL(blob));
        promise.catch(() => thumbnails.delete(key));
        thumbnails.set(key, promise);
    }
    return thumbnails.get(key);
}

/** Brush tip in one colour (white tip -> colour, alpha stays). Synchronous: the image must be loaded. */
export function tintedTip(image, color) {
    if (!tintedByImage.has(image)) tintedByImage.set(image, new Map());
    const tinted = tintedByImage.get(image);
    if (tinted.has(color)) return tinted.get(color);
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth || image.width;
    canvas.height = image.naturalHeight || image.height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    context.globalCompositeOperation = 'source-in';
    context.fillStyle = color;
    context.fillRect(0, 0, canvas.width, canvas.height);
    if (tinted.size >= MAX_COLORS_PER_TIP) tinted.delete(tinted.keys().next().value);
    tinted.set(color, canvas);
    return canvas;
}
