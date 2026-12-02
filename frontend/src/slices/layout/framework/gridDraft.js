// TEMPORARY (layout draft on every page): GridStack access for unlocking any page grid, also a static one.

const LABEL_SELECTOR = 'h1, h2, h3, h4, legend, strong, button';
// Without a visible change the user cannot see that the panels are movable now (see GridLayout.css).
const DRAFT_CLASS = 'grid-stack--draft';

export function unlockGrid(grid) {
    grid.setStatic(false);
    grid.enableMove(true);
    grid.enableResize(true);
    grid.el.classList.add(DRAFT_CLASS);
}

/** Back to the options of the page (static grids stay static, others only locked). */
export function lockGrid(grid, options) {
    grid.el.classList.remove(DRAFT_CLASS);
    grid.enableMove(false);
    grid.enableResize(false);
    if (options?.staticGrid) grid.setStatic(true);
}

/** Items in DOM order with position and a readable label (first heading or button of the panel). */
export function readDraftItems(grid) {
    return grid.getGridItems().map((element) => {
        const node = element.gridstackNode ?? {};
        return {
            id: node.id ?? (element.id || null),
            label: element.querySelector(LABEL_SELECTOR)?.textContent,
            x: node.x, y: node.y, w: node.w, h: node.h,
        };
    });
}

/** Saves the text as a file in the downloads of the browser. */
export function downloadJson(fileName, content) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
}
