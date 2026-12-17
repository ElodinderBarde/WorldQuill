// Picture of a cliff segment as canvas for the cliff path. An SVG drawn in parts (source rectangles) is rasterised
// at its own small size and gets blurry when zoomed in; this canvas has a fixed, higher resolution.

/** Height of the rasterised picture in pixels: sharp up to about 60 px per meter at the default width of 4.5 m. */
const TILE_HEIGHT_PX = 256;

const tiles = new WeakMap();

/** The loaded picture as canvas of TILE_HEIGHT_PX height (aspect kept), cached per picture. */
export function cliffTile(image) {
    if (!tiles.has(image)) {
        const width = image.naturalWidth || image.width;
        const height = image.naturalHeight || image.height;
        const canvas = document.createElement('canvas');
        canvas.height = TILE_HEIGHT_PX;
        canvas.width = Math.max(1, Math.round((width / height) * TILE_HEIGHT_PX));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        tiles.set(image, canvas);
    }
    return tiles.get(image);
}
