// Geometry of drawn lines and brush strokes, in meters. Pure functions.

/** Points [x0, y0, x1, y1, ...] as objects. */
export const toPoints = (flat) => Array.from({ length: Math.floor(flat.length / 2) }, (_, i) => ({ x: flat[2 * i], y: flat[2 * i + 1] }));

export const toFlat = (points) => points.flatMap((point) => [point.x, point.y]);

export function pathLength(flat) {
    let length = 0;
    for (let i = 2; i < flat.length; i += 2) length += Math.hypot(flat[i] - flat[i - 2], flat[i + 1] - flat[i - 1]);
    return length;
}

/**
 * Positions where a brush tip is stamped: every `spacing` meters along the path, starting at the first point.
 * A single point gives one stamp. Each position has the direction of the path (radians), for tips that follow it.
 */
/** Blur of a soften stroke: share of the brush size at full strength, and the spacing of its round clip spots. */
export const SOFTEN_BLUR_SHARE = 0.25;
export const SOFTEN_SPACING = 0.3;

/** Blur radius of a soften stroke in meters: share of the brush size times the strength (opacity). */
export const softenBlurMeters = (brush) => brush.sizeM * SOFTEN_BLUR_SHARE * (brush.opacity ?? 1);

/**
 * Rectangle of canvas pixels that a soften stroke reads and writes: the spots with their radius plus twice the blur,
 * cut to the canvas. toPixel maps a map point to canvas pixels. Null when nothing of it lies on the canvas.
 */
export function softenPixelBox(spots, radiusPixels, blurPixels, toPixel, canvasWidth, canvasHeight) {
    if (spots.length === 0) return null;
    const pixels = spots.map(({ x, y }) => toPixel(x, y));
    const pad = radiusPixels + 2 * blurPixels;
    const left = Math.max(0, Math.floor(Math.min(...pixels.map((p) => p.x)) - pad));
    const top = Math.max(0, Math.floor(Math.min(...pixels.map((p) => p.y)) - pad));
    const right = Math.min(canvasWidth, Math.ceil(Math.max(...pixels.map((p) => p.x)) + pad));
    const bottom = Math.min(canvasHeight, Math.ceil(Math.max(...pixels.map((p) => p.y)) + pad));
    return right > left && bottom > top ? { x: left, y: top, w: right - left, h: bottom - top } : null;
}

export function stampPositions(flat, spacing) {
    if (flat.length < 2) return [];
    const step = Math.max(spacing, 1e-3);
    const positions = [{ x: flat[0], y: flat[1], angle: 0 }];
    let carry = 0;
    for (let i = 2; i < flat.length; i += 2) {
        const x0 = flat[i - 2];
        const y0 = flat[i - 1];
        const dx = flat[i] - x0;
        const dy = flat[i + 1] - y0;
        const segment = Math.hypot(dx, dy);
        if (segment === 0) continue;
        const angle = Math.atan2(dy, dx);
        let distance = step - carry;
        while (distance <= segment) {
            const t = distance / segment;
            positions.push({ x: x0 + dx * t, y: y0 + dy * t, angle });
            distance += step;
        }
        carry = segment - (distance - step);
    }
    return positions;
}

function perpendicularDistance(point, start, end) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    if (length === 0) return Math.hypot(point.x - start.x, point.y - start.y);
    return Math.abs(dy * point.x - dx * point.y + end.x * start.y - end.y * start.x) / length;
}

/**
 * Ramer-Douglas-Peucker: removes points that lie less than tolerance meters from the simplified line.
 * A freehand stroke has hundreds of mouse points; the document keeps only the ones that change the shape.
 */
export function simplify(flat, tolerance) {
    const kept = new Set(simplifyIndices(flat, tolerance));
    return flat.filter((_, i) => kept.has(Math.floor(i / 2)));
}

/** Indices of the points that simplify keeps (for values per point, such as the pen pressure). */
export function simplifyIndices(flat, tolerance) {
    const points = toPoints(flat);
    if (points.length <= 2) return points.map((_, i) => i);
    const keep = new Array(points.length).fill(false);
    keep[0] = true;
    keep[points.length - 1] = true;
    const stack = [[0, points.length - 1]];
    while (stack.length > 0) {
        const [first, last] = stack.pop();
        let maxDistance = 0;
        let index = -1;
        for (let i = first + 1; i < last; ++i) {
            const distance = perpendicularDistance(points[i], points[first], points[last]);
            if (distance > maxDistance) {
                maxDistance = distance;
                index = i;
            }
        }
        if (index >= 0 && maxDistance > tolerance) {
            keep[index] = true;
            stack.push([first, index], [index, last]);
        }
    }
    return points.map((_, i) => i).filter((i) => keep[i]);
}

/** Bounding box of points { x, y, width, height }. */
export function bounds(flat) {
    const points = toPoints(flat);
    if (points.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/** Moves all points by (dx, dy). */
export const translate = (flat, dx, dy) => flat.map((value, i) => value + (i % 2 === 0 ? dx : dy));

/** Area of a polygon in square meters (shoelace formula); the property panel shows it. */
export function polygonArea(flat) {
    const points = toPoints(flat);
    let sum = 0;
    points.forEach((point, i) => {
        const next = points[(i + 1) % points.length];
        sum += point.x * next.y - next.x * point.y;
    });
    return Math.abs(sum) / 2;
}
