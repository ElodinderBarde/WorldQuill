// Free places for new party tokens. Pure functions, no Foundry API.

/**
 * Top left corners for count tokens: a row in the middle of the scene, one cell apart, snapped to the grid.
 * Cells taken by other tokens ("x,y" of their top left corner) are skipped.
 * @returns {Array<{ x: number, y: number }>}
 */
export function partyTokenPositions({ width, height, gridSize }, count, taken = new Set()) {
    const row = Math.floor(height / 2 / gridSize) * gridSize;
    const firstColumn = Math.max(0, Math.floor((width / 2) / gridSize - count / 2)) * gridSize;
    const positions = [];
    for (let x = firstColumn; positions.length < count && x < width; x += gridSize) {
        if (!taken.has(`${x},${row}`)) positions.push({ x, y: row });
    }
    // Scene too narrow: the rest stands in the next rows from the left.
    for (let y = row + gridSize; positions.length < count && y < height; y += gridSize) {
        for (let x = 0; positions.length < count && x < width; x += gridSize) {
            if (!taken.has(`${x},${y}`)) positions.push({ x, y });
        }
    }
    return positions;
}
