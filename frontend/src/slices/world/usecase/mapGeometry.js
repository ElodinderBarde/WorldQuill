// Geometry of the map view: fit the image into the box, zoom around the mouse pointer, keep the image in view,
// convert a pointer position into a share of the image. Pure functions, no React, no DOM.
//
// A marker stores its position as share of the image (0 = left/top, 1 = right/bottom). Therefore it fits every
// image shape (square, wide, tall) and every size of the view, without a fixed frame.

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 8;
export const ZOOM_STEP = 1.25;

/** Start view: whole image, centered. offset: shift of the image in pixels against the centered position. */
export const INITIAL_VIEW = { zoom: MIN_ZOOM, offsetX: 0, offsetY: 0 };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** Largest size of the image inside the box without cut and without distortion. */
export function fitSize(natural, box) {
    if (!natural?.width || !natural?.height || !box?.width || !box?.height) return { width: 0, height: 0 };
    const scale = Math.min(box.width / natural.width, box.height / natural.height);
    return { width: natural.width * scale, height: natural.height * scale };
}

export const clampZoom = (zoom) => clamp(zoom, MIN_ZOOM, MAX_ZOOM);

/** Shift along one axis: a zoomed image covers the box, a smaller image stays centered. */
function clampAxis(offset, fitted, zoom, box) {
    const base = (box - fitted) / 2;
    const scaled = fitted * zoom;
    const result = scaled <= box ? (box - scaled) / 2 - base : clamp(offset, box - scaled - base, -base);
    return result || 0; // no -0 in the state
}

export function clampView(view, fitted, box) {
    return {
        zoom: view.zoom,
        offsetX: clampAxis(view.offsetX, fitted.width, view.zoom, box.width),
        offsetY: clampAxis(view.offsetY, fitted.height, view.zoom, box.height),
    };
}

/**
 * New view after zooming by factor; the image point under the pointer stays under the pointer.
 * pointer: position in the box (pixels from its top left corner).
 */
export function zoomAround(view, factor, pointer, fitted, box) {
    const zoom = clampZoom(view.zoom * factor);
    const ratio = zoom / view.zoom;
    const baseX = (box.width - fitted.width) / 2;
    const baseY = (box.height - fitted.height) / 2;
    const fromX = pointer.x - baseX;
    const fromY = pointer.y - baseY;
    return clampView({
        zoom,
        offsetX: fromX - (fromX - view.offsetX) * ratio,
        offsetY: fromY - (fromY - view.offsetY) * ratio,
    }, fitted, box);
}

/** Shift by a mouse movement (pan), limited so that the image stays in view. */
export const panBy = (view, deltaX, deltaY, fitted, box) =>
    clampView({ ...view, offsetX: view.offsetX + deltaX, offsetY: view.offsetY + deltaY }, fitted, box);

/** Pointer position as share of the image (0 ... 1); rect: bounding box of the shown (scaled) image. */
export function toShare(clientX, clientY, rect) {
    if (!rect?.width || !rect?.height) return null;
    return {
        x: clamp((clientX - rect.left) / rect.width, 0, 1),
        y: clamp((clientY - rect.top) / rect.height, 0, 1),
    };
}
