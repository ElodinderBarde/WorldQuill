import { Shape } from 'react-konva';

import { cellScreenPixels, GRID_SHAPE, hexCorners, hexesInView, squareGridLines } from '../../../usecase/grid.js';

/** Below this cell size on screen the grid is not drawn: it would only grey the map. */
export const MIN_CELL_SCREEN_PIXELS = 6;

/** Grid of a grid layer, only inside the map and the visible view. view: { x, y, width, height } in meters. */
export default function GridShape({ grid, view, size, scale, opacity }) {
    if (cellScreenPixels(grid, 1 / scale) < MIN_CELL_SCREEN_PIXELS) return null;
    const visible = {
        x: Math.max(0, view.x),
        y: Math.max(0, view.y),
        width: Math.min(size.widthM, view.x + view.width) - Math.max(0, view.x),
        height: Math.min(size.heightM, view.y + view.height) - Math.max(0, view.y),
    };
    if (visible.width <= 0 || visible.height <= 0) return null;
    return (
        <Shape
            listening={false}
            opacity={grid.opacity * opacity}
            sceneFunc={(context) => {
                const native = context._context;
                native.save();
                native.beginPath();
                native.rect(0, 0, size.widthM, size.heightM);
                native.clip();
                native.strokeStyle = grid.color;
                native.lineWidth = 1 / scale;
                native.beginPath();
                if (grid.shape === GRID_SHAPE.HEX) {
                    hexesInView(grid.cellM, visible).forEach(({ q, r }) => {
                        hexCorners(q, r, grid.cellM).forEach((corner, index) => {
                            if (index === 0) native.moveTo(corner.x, corner.y);
                            else native.lineTo(corner.x, corner.y);
                        });
                        native.closePath();
                    });
                } else {
                    const lines = squareGridLines(grid.cellM, visible);
                    lines.xs.forEach((x) => {
                        native.moveTo(x, visible.y);
                        native.lineTo(x, visible.y + visible.height);
                    });
                    lines.ys.forEach((y) => {
                        native.moveTo(visible.x, y);
                        native.lineTo(visible.x + visible.width, y);
                    });
                }
                native.stroke();
                native.restore();
            }}
        />
    );
}
