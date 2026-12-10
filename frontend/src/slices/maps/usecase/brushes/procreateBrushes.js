// Procreate brushes (.brushset with several brushes, .brush with one). Both are ZIP archives. Each brush has a
// folder with Shape.png (the tip, white on black) and Grain.png (texture, ignored). The settings (Brush.archive,
// a binary plist) are not read: size, dynamics and the name are lost. Names become "Procreate 1", "Procreate 2".
// The layout is not officially documented; unsure for old Procreate versions.

const SHAPE_FILE = 'shape.png';
const SHAPE_FALLBACK = /(^|\/)shape[^/]*\.(png|jpe?g)$/i;

/**
 * entries: [{ path, bytes }] of the unpacked archive (the framework unzips).
 * Result: pictures for the framework to decode: [{ name, bytes }], in the order of the folders.
 */
export function procreateShapes(entries, baseName = 'Procreate') {
    const shapes = entries
        .filter((entry) => !entry.path.startsWith('__MACOSX/'))
        .filter((entry) => entry.path.toLowerCase().endsWith(`/${SHAPE_FILE}`) || entry.path.toLowerCase() === SHAPE_FILE
            || SHAPE_FALLBACK.test(entry.path))
        .sort((a, b) => a.path.localeCompare(b.path));
    const unique = shapes.filter((entry, index) => shapes.findIndex((other) => folderOf(other.path) === folderOf(entry.path)) === index);
    return unique.map((entry, index) => ({ name: unique.length === 1 ? baseName : `${baseName} ${index + 1}`, bytes: entry.bytes }));
}

const folderOf = (path) => path.slice(0, Math.max(0, path.lastIndexOf('/')));
