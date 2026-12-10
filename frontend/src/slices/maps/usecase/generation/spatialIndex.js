// Grid index of the generator: blocking rectangles and line segments (roads, rivers, walls) per grid cell, so a free
// place test looks only at its neighbourhood (a city has hundreds of stamps and road segments).

import { boxesOverlap, boxSegmentDistance, distanceToSegment } from './geometry.js';

const KEY_OFFSET = 4096;
const KEY_STRIDE = 8192;

/** cellM: size of one grid cell in meters. */
export function createSpatialIndex(cellM) {
    const cells = new Map();
    const key = (i, j) => (i + KEY_OFFSET) * KEY_STRIDE + (j + KEY_OFFSET);
    const forCells = (minX, minY, maxX, maxY, visit) => {
        for (let i = Math.floor(minX / cellM); i <= Math.floor(maxX / cellM); ++i) {
            for (let j = Math.floor(minY / cellM); j <= Math.floor(maxY / cellM); ++j) visit(key(i, j));
        }
    };
    const cellOf = (cellKey) => {
        let cell = cells.get(cellKey);
        if (!cell) {
            cell = { boxes: [], segments: [] };
            cells.set(cellKey, cell);
        }
        return cell;
    };
    const collect = (x, y, radius, kind) => {
        const found = new Set();
        forCells(x - radius, y - radius, x + radius, y + radius, (cellKey) => cells.get(cellKey)?.[kind].forEach((item) => found.add(item)));
        return found;
    };
    const radiusOf = (box) => Math.hypot(box.w, box.h) / 2;

    const index = {
        addBox(box) {
            const r = radiusOf(box);
            forCells(box.x - r, box.y - r, box.x + r, box.y + r, (cellKey) => cellOf(cellKey).boxes.push(box));
        },
        /** segment: { ax, ay, bx, by, half, kind, owner }. */
        addSegment(segment) {
            const { ax, ay, bx, by, half } = segment;
            forCells(Math.min(ax, bx) - half, Math.min(ay, by) - half, Math.max(ax, bx) + half, Math.max(ay, by) + half,
                (cellKey) => cellOf(cellKey).segments.push(segment));
        },
        addLine(flat, half, kind, owner) {
            for (let i = 0; i + 3 < flat.length; i += 2) {
                index.addSegment({ ax: flat[i], ay: flat[i + 1], bx: flat[i + 2], by: flat[i + 3], half, kind, owner });
            }
        },
        /** True when the rectangle grown by gap meets a stored rectangle. A negative gap lets rectangles touch. */
        boxBlocked(box, gap) {
            const grown = { ...box, w: Math.max(0.1, box.w + 2 * gap), h: Math.max(0.1, box.h + 2 * gap) };
            for (const other of collect(box.x, box.y, radiusOf(grown), 'boxes')) {
                if (boxesOverlap(grown, other)) return true;
            }
            return false;
        },
        /** True when a stored segment is closer to the rectangle than its half width plus gap. */
        boxNearSegment(box, gap) {
            for (const segment of collect(box.x, box.y, radiusOf(box) + gap, 'segments')) {
                if (boxSegmentDistance(box, segment.ax, segment.ay, segment.bx, segment.by) < segment.half + gap) return true;
            }
            return false;
        },
        /** Nearest segment within radius of the point that accept() lets through; { segment, distance } or null. */
        nearestSegment(x, y, radius, accept = () => true) {
            let best = null;
            for (const segment of collect(x, y, radius, 'segments')) {
                if (!accept(segment)) continue;
                const distance = distanceToSegment(x, y, segment.ax, segment.ay, segment.bx, segment.by);
                if (distance <= radius && (!best || distance < best.distance)) best = { segment, distance };
            }
            return best;
        },
    };
    return index;
}
