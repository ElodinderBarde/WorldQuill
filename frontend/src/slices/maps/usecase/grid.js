// Grid geometry in meters. Square grids and hex grids (pointy top, axial coordinates q, r).
// The cell size is the distance between two opposite sides of a cell: 1.5 m = 5 ft, as on D&D 5e battle maps.
// Pure functions, no DOM.

export const GRID_SHAPE = Object.freeze({ SQUARE: 'SQUARE', HEX: 'HEX' });
export const DEFAULT_CELL_METERS = 1.5;
const SQRT3 = Math.sqrt(3);

/** Corner radius of a hex whose flat sides are cellMeters apart. */
export const hexRadius = (cellMeters) => cellMeters / SQRT3;

/** Centre of the hex (q, r) in meters. */
export function hexToPoint(q, r, cellMeters) {
    const radius = hexRadius(cellMeters);
    return { x: radius * SQRT3 * (q + r / 2), y: radius * 1.5 * r };
}

/** Rounds fractional axial coordinates to the hex that contains the point (cube rounding). */
export function roundHex(q, r) {
    const s = -q - r;
    let rq = Math.round(q);
    let rr = Math.round(r);
    const rs = Math.round(s);
    const dq = Math.abs(rq - q);
    const dr = Math.abs(rr - r);
    const ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs;
    else if (dr > ds) rr = -rq - rs;
    // Avoid -0, it makes tests and keys ugly.
    return { q: rq + 0, r: rr + 0 };
}

/** Hex (q, r) that contains the point. */
export function pointToHex(x, y, cellMeters) {
    const radius = hexRadius(cellMeters);
    return roundHex(((SQRT3 / 3) * x - y / 3) / radius, ((2 / 3) * y) / radius);
}

/** The six corners of the hex (q, r), clockwise from the top. */
export function hexCorners(q, r, cellMeters) {
    const center = hexToPoint(q, r, cellMeters);
    const radius = hexRadius(cellMeters);
    return Array.from({ length: 6 }, (_, index) => {
        const angle = (Math.PI / 180) * (60 * index - 90);
        return { x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };
    });
}

/** Grid cell under the point: square { col, row } or hex { q, r }. */
export function cellAt(grid, x, y) {
    if (grid.shape === GRID_SHAPE.HEX) return pointToHex(x, y, grid.cellM);
    return { col: Math.floor(x / grid.cellM), row: Math.floor(y / grid.cellM) };
}

/** Centre of the cell under the point. */
export function snapToCellCenter(grid, x, y) {
    if (grid.shape === GRID_SHAPE.HEX) {
        const hex = pointToHex(x, y, grid.cellM);
        return hexToPoint(hex.q, hex.r, grid.cellM);
    }
    const half = grid.cellM / 2;
    return { x: Math.floor(x / grid.cellM) * grid.cellM + half, y: Math.floor(y / grid.cellM) * grid.cellM + half };
}

/** Nearest corner of a square cell (walls, roads); on hex grids the nearest hex corner or centre. */
export function snapToVertex(grid, x, y) {
    if (grid.shape === GRID_SHAPE.HEX) {
        const hex = pointToHex(x, y, grid.cellM);
        const candidates = [hexToPoint(hex.q, hex.r, grid.cellM), ...hexCorners(hex.q, hex.r, grid.cellM)];
        return candidates.reduce((best, point) =>
            Math.hypot(point.x - x, point.y - y) < Math.hypot(best.x - x, best.y - y) ? point : best);
    }
    return { x: Math.round(x / grid.cellM) * grid.cellM, y: Math.round(y / grid.cellM) * grid.cellM };
}

/**
 * Snap position of a stamp: with an odd number of cells the centre lies in the middle of a cell, with an even
 * number on a grid line. Like that a 2 x 2 house fills exactly four cells.
 */
export function snapStamp(grid, x, y, cellsWide = 1, cellsHigh = 1) {
    if (grid.shape === GRID_SHAPE.HEX) return snapToCellCenter(grid, x, y);
    const axis = (value, cells) => (cells % 2 === 1
        ? Math.floor(value / grid.cellM) * grid.cellM + grid.cellM / 2
        : Math.round(value / grid.cellM) * grid.cellM);
    return { x: axis(x, cellsWide), y: axis(y, cellsHigh) };
}

/** Positions of the vertical and horizontal lines of a square grid inside the view (meters). */
export function squareGridLines(cellMeters, view) {
    const lines = (from, to) => {
        const first = Math.ceil(from / cellMeters);
        const last = Math.floor(to / cellMeters);
        return Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => (first + index) * cellMeters);
    };
    return { xs: lines(view.x, view.x + view.width), ys: lines(view.y, view.y + view.height) };
}

/** Axial coordinates of all hexes that touch the view (meters). */
export function hexesInView(cellMeters, view) {
    const radius = hexRadius(cellMeters);
    const rowHeight = radius * 1.5;
    const width = radius * SQRT3;
    const firstRow = Math.floor(view.y / rowHeight) - 1;
    const lastRow = Math.ceil((view.y + view.height) / rowHeight) + 1;
    const hexes = [];
    for (let r = firstRow; r <= lastRow; ++r) {
        const firstQ = Math.floor(view.x / width - r / 2) - 1;
        const lastQ = Math.ceil((view.x + view.width) / width - r / 2) + 1;
        for (let q = firstQ; q <= lastQ; ++q) hexes.push({ q, r });
    }
    return hexes;
}

/** Size of one cell on the screen in pixels; the editor hides a grid whose cells are too small to see. */
export const cellScreenPixels = (grid, metersPerScreenPixel) => grid.cellM / metersPerScreenPixel;

/** Readable name of a cell, for the status bar ("C7" on square grids, "q 3 / r -2" on hex grids). */
export function cellLabel(grid, x, y) {
    const cell = cellAt(grid, x, y);
    if (grid.shape === GRID_SHAPE.HEX) return `q ${cell.q} / r ${cell.r}`;
    return `${columnName(cell.col)}${cell.row + 1}`;
}

const LETTERS = 26;
const LETTER_A = 65;
/** 0 -> A, 25 -> Z, 26 -> AA (like spreadsheet columns); negative columns as "-A". */
export function columnName(column) {
    if (column < 0) return `-${columnName(-column - 1)}`;
    let name = '';
    let rest = column + 1;
    while (rest > 0) {
        const index = (rest - 1) % LETTERS;
        name = String.fromCharCode(LETTER_A + index) + name;
        rest = Math.floor((rest - 1) / LETTERS);
    }
    return name;
}
