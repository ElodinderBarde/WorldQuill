// Geometry of the map view: fit the image into the box, zoom around the mouse pointer, keep the image in view,
// convert a pointer position into a share of the image, bring an element into view. Pure functions, no React, no DOM.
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

// Free space in pixels around an element that the view brings into sight (about the size of a large symbol).
export const FOCUS_MARGIN_PX = 48;

/** Largest zoom at which a span (share of the image) fits into the room (pixels); no limit for a point. */
const fitZoom = (span, fittedLength, room) => (span > 0 ? room / (span * fittedLength) : Infinity);

/** Position of a share of the image in the box (pixels), along one axis. */
const screenPosition = (share, offset, fitted, zoom, box) => (box - fitted) / 2 + offset + share * fitted * zoom;

function isInView(view, bounds, fitted, box, margin) {
    const left = screenPosition(bounds.minX, view.offsetX, fitted.width, view.zoom, box.width);
    const right = screenPosition(bounds.maxX, view.offsetX, fitted.width, view.zoom, box.width);
    const top = screenPosition(bounds.minY, view.offsetY, fitted.height, view.zoom, box.height);
    const bottom = screenPosition(bounds.maxY, view.offsetY, fitted.height, view.zoom, box.height);
    return left >= margin.x && right <= box.width - margin.x && top >= margin.y && bottom <= box.height - margin.y;
}

/**
 * View that shows the bounds ({ minX, minY, maxX, maxY }, shares of the image) completely, with a margin.
 * A visible element keeps the view (no jump). Otherwise the element moves to the centre; the zoom only goes down as
 * far as needed to fit it, it never goes up (the user chose the zoom). The image stays in view (clampView).
 */
export function focusView(view, bounds, fitted, box, marginPx = FOCUS_MARGIN_PX) {
    if (!bounds || !fitted?.width || !fitted?.height || !box?.width || !box?.height) return view;
    // A small view (phone) keeps at least half of its size for the element.
    const margin = { x: Math.min(marginPx, box.width / 4), y: Math.min(marginPx, box.height / 4) };
    const zoom = clampZoom(Math.min(
        view.zoom,
        fitZoom(bounds.maxX - bounds.minX, fitted.width, box.width - 2 * margin.x),
        fitZoom(bounds.maxY - bounds.minY, fitted.height, box.height - 2 * margin.y),
    ));
    if (zoom === view.zoom && isInView(view, bounds, fitted, box, margin)) return view;
    const centerX = (bounds.minX + bounds.maxX) / 2;
    const centerY = (bounds.minY + bounds.maxY) / 2;
    return clampView({
        zoom,
        offsetX: box.width / 2 - (box.width - fitted.width) / 2 - centerX * fitted.width * zoom,
        offsetY: box.height / 2 - (box.height - fitted.height) / 2 - centerY * fitted.height * zoom,
    }, fitted, box);
}
