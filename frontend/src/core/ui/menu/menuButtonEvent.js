// A left click on a "⋯" button opens the same context menu as a right click. Pure function.

/**
 * Event in the shape the context menu handlers read (clientX, clientY, preventDefault): the menu opens below the
 * button. The real click must not reach the row (selection), so it is stopped.
 */
export function menuEventFrom(clickEvent) {
    clickEvent.stopPropagation();
    const rect = clickEvent.currentTarget.getBoundingClientRect();
    return {
        clientX: rect.left,
        clientY: rect.bottom,
        currentTarget: clickEvent.currentTarget,
        target: clickEvent.currentTarget,
        preventDefault: () => clickEvent.preventDefault(),
        stopPropagation: () => {},
    };
}
