// Folder tree of the guide from the folder paths of its pages. Pure functions.

const SEPARATOR = '/';
const byName = (left, right) => left.name.localeCompare(right.name, 'de', { numeric: true });
const byTitle = (left, right) => left.title.localeCompare(right.title, 'de', { numeric: true });

function folderAt(root, parts) {
    let folder = root;
    parts.forEach((name, index) => {
        let child = folder.folders.find((entry) => entry.name === name);
        if (!child) {
            child = { name, path: parts.slice(0, index + 1).join(SEPARATOR), folders: [], pages: [] };
            folder.folders.push(child);
        }
        folder = child;
    });
    return folder;
}

function sortFolder(folder) {
    folder.folders.sort(byName).forEach(sortFolder);
    folder.pages.sort(byTitle);
    return folder;
}

/** pages: [{ id, folderPath, title }] -> { name: '', path: '', folders: [...], pages: [...] }, sorted naturally. */
export function guideTreeOf(pages) {
    const root = { name: '', path: '', folders: [], pages: [] };
    pages.forEach((page) => {
        const parts = (page.folderPath ?? '').split(SEPARATOR).filter(Boolean);
        folderAt(root, parts).pages.push(page);
    });
    return sortFolder(root);
}

/** Paths of the folders that hold the page, so that the tree opens them. */
export function openPathsFor(page) {
    const parts = (page?.folderPath ?? '').split(SEPARATOR).filter(Boolean);
    return parts.map((_, index) => parts.slice(0, index + 1).join(SEPARATOR));
}

/** Page { id, folderPath, title } of the guide tree with this id, or null. */
export function findGuidePage(folder, id) {
    return folder.pages.find((entry) => entry.id === id)
        ?? folder.folders.reduce((found, child) => found ?? findGuidePage(child, id), null);
}
