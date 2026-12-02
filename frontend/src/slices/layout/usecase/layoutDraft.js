// TEMPORARY: layout draft on every page. The user arranges a page and saves the result as a JSON file;
// the positions of the files become the new defaults in the code. Afterwards only the home page stays arrangeable.
// Pure functions.

const MAX_LABEL_LENGTH = 60;

/** Name of the downloaded file, for example layout-quests.json; "/" = home. */
export function draftFileName(path) {
    const slug = path.replace(/^\/+|\/+$/g, '').replace(/[^A-Za-z0-9]+/g, '-') || 'home';
    return `layout-${slug}.json`;
}

export const shortLabel = (text) => (text ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_LABEL_LENGTH);

/**
 * Content of the JSON file. items in DOM order (= order of the GridItems in the JSX of the page), so a panel
 * without id is found again by its index and its label.
 */
export function toDraftFile({ path, columns, cellHeight, viewportWidth, createdAt, items }) {
    return {
        page: path,
        columns,
        cellHeight,
        viewportWidth,
        createdAt,
        items: items.map((item, index) => ({ index, id: item.id ?? null, label: shortLabel(item.label), x: item.x, y: item.y, w: item.w, h: item.h })),
    };
}
