// Highlight of the large map: a click on an entry of the left list (marker or zone) highlights that element on the
// map until another entry, a click on the map or Escape ends it. Pure functions, no React, no DOM.
//
// Positions are shares of the image (0 ... 1), as in mapGeometry.js.

export const HIGHLIGHT_KIND = { MARKER: 'marker', ZONE: 'zone' };

/** Highlight after a click on a list entry: the same entry again ends the highlight. */
export function toggleHighlight(current, kind, id) {
    if (current?.kind === kind && current.id === id) return null;
    return { kind, id };
}

export const isHighlighted = (highlight, kind, id) => highlight?.kind === kind && highlight.id === id;

/** Smallest rectangle around the corners of a zone; null without corners. */
export function pointsBounds(points) {
    if (!points?.length) return null;
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
}

/** A marker is a point: its rectangle has no size. */
export const markerBounds = (marker) => ({ minX: marker.x, minY: marker.y, maxX: marker.x, maxY: marker.y });

/** The highlighted element among all markers or zones of the map; null if it is gone (deleted, other map). */
export function highlightedItem(highlight, markers, zones) {
    if (!highlight) return null;
    const items = highlight.kind === HIGHLIGHT_KIND.MARKER ? markers : zones;
    return items.find((item) => item.id === highlight.id) ?? null;
}

/** Rectangle that the map brings into view for the highlighted element; null without element. */
export function highlightBounds(highlight, markers, zones) {
    const item = highlightedItem(highlight, markers, zones);
    if (!item) return null;
    return highlight.kind === HIGHLIGHT_KIND.MARKER ? markerBounds(item) : pointsBounds(item.points);
}

/**
 * Shown items plus the highlighted one, if a hidden layer, a filter or the zone switch hides it: while it is
 * highlighted it stays visible. revealed: the element is visible only because of the highlight.
 */
export function withHighlighted(shown, highlighted) {
    if (!highlighted || shown.some((item) => item.id === highlighted.id)) return { items: shown, revealed: false };
    return { items: [...shown, highlighted], revealed: true };
}
