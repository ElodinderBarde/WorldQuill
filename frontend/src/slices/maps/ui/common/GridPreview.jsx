import { useEffect, useRef } from 'react';

import { patchTile, patternTile, TILE_PIXELS } from '../../framework/canvas/patternCanvas.js';
import { PATCH_REPEAT } from '../../usecase/patterns/backgroundPatterns.js';
import { GRID_SHAPE, hexCorners, hexesInView, squareGridLines } from '../../usecase/grid.js';

const DEFAULT_VIEW_METERS = 12;

/**
 * Small picture of the ground with the grid. viewMeters: shown width in meters (default: eight cells or 12 m).
 * Used by the wizard (grid and ground steps).
 */
export default function GridPreview({ grid, background, width = 360, height = 220, viewMeters }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const context = canvasRef.current.getContext('2d');
        const shownMeters = viewMeters ?? (grid ? grid.cellM * 8 : DEFAULT_VIEW_METERS);
        const pixelsPerMeter = width / shownMeters;
        context.clearRect(0, 0, width, height);
        fillPattern(context, patternTile(background), background.tileSize * pixelsPerMeter, width, height);
        const patches = patchTile(background);
        // The patch tile carries the strength in its alpha already.
        if (patches) fillPattern(context, patches, background.tileSize * PATCH_REPEAT * pixelsPerMeter, width, height);
        if (grid) drawGrid(context, grid, pixelsPerMeter, width, height);
    }, [grid, background, width, height, viewMeters]);

    return <canvas ref={canvasRef} className="mm-grid-preview" width={width} height={height} aria-label="Vorschau" />;
}

function fillPattern(context, tile, tileScreenPixels, width, height) {
    const pattern = context.createPattern(tile, 'repeat');
    const scale = tileScreenPixels / (tile.width || TILE_PIXELS);
    pattern.setTransform(new DOMMatrix([scale, 0, 0, scale, 0, 0]));
    context.fillStyle = pattern;
    context.fillRect(0, 0, width, height);
}

function drawGrid(context, grid, pixelsPerMeter, width, height) {
    const view = { x: 0, y: 0, width: width / pixelsPerMeter, height: height / pixelsPerMeter };
    context.save();
    context.strokeStyle = grid.color;
    context.globalAlpha = grid.opacity;
    context.lineWidth = 1;
    context.beginPath();
    if (grid.shape === GRID_SHAPE.HEX) {
        hexesInView(grid.cellM, view).forEach(({ q, r }) => {
            hexCorners(q, r, grid.cellM).forEach((corner, index) => {
                const x = corner.x * pixelsPerMeter;
                const y = corner.y * pixelsPerMeter;
                if (index === 0) context.moveTo(x, y);
                else context.lineTo(x, y);
            });
            context.closePath();
        });
    } else {
        const lines = squareGridLines(grid.cellM, view);
        lines.xs.forEach((x) => {
            const screenX = Math.round(x * pixelsPerMeter) + 0.5;
            context.moveTo(screenX, 0);
            context.lineTo(screenX, height);
        });
        lines.ys.forEach((y) => {
            const screenY = Math.round(y * pixelsPerMeter) + 0.5;
            context.moveTo(0, screenY);
            context.lineTo(width, screenY);
        });
    }
    context.stroke();
    context.restore();
}
