// Outlines of filled cells of a grid ({ cols, rows }, cell indexes y * cols + x). Pure functions, cell units.
// Used by the world generator and the rock brush.

/**
 * Outlines of a set of cells as loops of cell corners (x, y in cells). Each boundary edge has the cells on its right
 * (y points down); a corner where two cells only touch diagonally can split one outline into two loops.
 */
export function outlines(grid, filled) {
    const { cols } = grid;
    const has = (x, y) => x >= 0 && y >= 0 && x < cols && y < grid.rows && filled.has(y * cols + x);
    const edges = new Map();
    const addEdge = (x1, y1, x2, y2) => {
        const from = `${x1},${y1}`;
        if (!edges.has(from)) edges.set(from, []);
        edges.get(from).push([x2, y2]);
    };
    filled.forEach((index) => {
        const x = index % cols;
        const y = Math.floor(index / cols);
        if (!has(x, y - 1)) addEdge(x, y, x + 1, y);
        if (!has(x + 1, y)) addEdge(x + 1, y, x + 1, y + 1);
        if (!has(x, y + 1)) addEdge(x + 1, y + 1, x, y + 1);
        if (!has(x - 1, y)) addEdge(x, y + 1, x, y);
    });
    const loops = [];
    edges.forEach((targets, start) => {
        while (targets.length > 0) {
            const loop = [start.split(',').map(Number)];
            let next = targets.pop();
            while (`${next[0]},${next[1]}` !== start) {
                loop.push(next);
                const onward = edges.get(`${next[0]},${next[1]}`);
                if (!onward || onward.length === 0) break;
                next = onward.pop();
            }
            if (loop.length >= 4) loops.push(loop);
        }
    });
    return loops;
}

/** Midpoints of the loop edges without points on a straight line: the steps of the grid become diagonals. */
export function softenedLoop(loop) {
    const midpoints = loop.map((point, index) => {
        const next = loop[(index + 1) % loop.length];
        return [(point[0] + next[0]) / 2, (point[1] + next[1]) / 2];
    });
    return midpoints.filter((point, index) => {
        const previous = midpoints[(index + midpoints.length - 1) % midpoints.length];
        const next = midpoints[(index + 1) % midpoints.length];
        const cross = (point[0] - previous[0]) * (next[1] - point[1]) - (point[1] - previous[1]) * (next[0] - point[0]);
        return Math.abs(cross) > 1e-9;
    });
}
