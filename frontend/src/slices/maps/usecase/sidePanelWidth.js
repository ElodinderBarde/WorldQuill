// Width of the left side panel of the editor (Bibliothek, Ebenen, Elemente). The user drags its right edge; the width
// is remembered per browser. Pure rules; the editor page stores the value.

export const SIDE_PANEL_WIDTH = Object.freeze({ DEFAULT: 340, MIN: 260, MAX: 560 });
/** Step of the arrow keys on the drag handle, pixels. */
export const SIDE_PANEL_KEY_STEP = 20;

/** A stored or dragged width inside the limits; anything that is no number gives the default. */
export function clampSidePanelWidth(width) {
    if (typeof width !== 'number' || !Number.isFinite(width)) return SIDE_PANEL_WIDTH.DEFAULT;
    return Math.round(Math.min(SIDE_PANEL_WIDTH.MAX, Math.max(SIDE_PANEL_WIDTH.MIN, width)));
}

/** Width while dragging: the width at the start plus the way of the pointer. */
export const draggedSidePanelWidth = (startWidth, startX, currentX) => clampSidePanelWidth(startWidth + currentX - startX);

/** Width after an arrow key on the handle (ArrowLeft narrower, ArrowRight wider, Home: default); null: other key. */
export function keyedSidePanelWidth(width, key) {
    if (key === 'ArrowLeft') return clampSidePanelWidth(width - SIDE_PANEL_KEY_STEP);
    if (key === 'ArrowRight') return clampSidePanelWidth(width + SIDE_PANEL_KEY_STEP);
    if (key === 'Home') return SIDE_PANEL_WIDTH.DEFAULT;
    return null;
}
