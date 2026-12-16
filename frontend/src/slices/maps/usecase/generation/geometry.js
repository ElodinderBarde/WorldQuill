// Plane geometry of the generator, meters. Lines are flat point lists [x0, y0, x1, y1, ...].

/** Corners of a rotated rectangle (center x/y, size w/h, angle in radians). */
export function boxCorners({ x, y, w, h, angle }) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]
        .map(([dx, dy]) => [x + dx * cos - dy * sin, y + dx * sin + dy * cos]);
}

function projection(corners, [ax, ay]) {
    const values = corners.map(([x, y]) => x * ax + y * ay);
    return [Math.min(...values), Math.max(...values)];
}

/** True when two rotated rectangles overlap (separating axis test). */
export function boxesOverlap(a, b) {
    // Quick exit: the circles around both rectangles do not touch.
    if (Math.hypot(a.x - b.x, a.y - b.y) > (Math.hypot(a.w, a.h) + Math.hypot(b.w, b.h)) / 2) return false;
    const cornersA = boxCorners(a);
    const cornersB = boxCorners(b);
    const axes = [a.angle, a.angle + Math.PI / 2, b.angle, b.angle + Math.PI / 2].map((angle) => [Math.cos(angle), Math.sin(angle)]);
    return axes.every((axis) => {
        const [minA, maxA] = projection(cornersA, axis);
        const [minB, maxB] = projection(cornersB, axis);
        return maxA > minB && maxB > minA;
    });
}

/** The rectangle grown by margin on every side. */
export const grownBox = (box, margin) => ({ ...box, w: box.w + 2 * margin, h: box.h + 2 * margin });

export function distanceToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function distanceToLine(px, py, flat) {
    let best = Infinity;
    for (let i = 0; i + 3 < flat.length; i += 2) {
        best = Math.min(best, distanceToSegment(px, py, flat[i], flat[i + 1], flat[i + 2], flat[i + 3]));
    }
    return best;
}

/** Smallest distance from a rectangle (corners, edge middles, center) to a line. */
export function boxDistanceToLine(box, flat) {
    const corners = boxCorners(box);
    const middles = corners.map(([x, y], i) => [(x + corners[(i + 1) % 4][0]) / 2, (y + corners[(i + 1) % 4][1]) / 2]);
    return Math.min(...[[box.x, box.y], ...corners, ...middles].map(([x, y]) => distanceToLine(x, y, flat)));
}

export function pointInPolygon(px, py, flat) {
    let inside = false;
    for (let i = 0, j = flat.length - 2; i < flat.length; j = i, i += 2) {
        const [xi, yi, xj, yj] = [flat[i], flat[i + 1], flat[j], flat[j + 1]];
        if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
}

export const boxInsideRect = (box, width, height, margin) =>
    boxCorners(box).every(([x, y]) => x >= margin && y >= margin && x <= width - margin && y <= height - margin);

/**
 * Part of the line from a in direction (dx, dy) that lies inside the rectangle 0..width x 0..height, both ways.
 * Returns [start, end] as points, or null when the line misses the rectangle.
 */
export function clipRay(a, dx, dy, width, height) {
    let low = -Infinity;
    let high = Infinity;
    const limits = [[dx, a.x, width], [dy, a.y, height]];
    for (const [direction, start, size] of limits) {
        if (direction === 0) {
            if (start < 0 || start > size) return null;
        } else {
            const t0 = (0 - start) / direction;
            const t1 = (size - start) / direction;
            low = Math.max(low, Math.min(t0, t1));
            high = Math.min(high, Math.max(t0, t1));
        }
    }
    if (low > high) return null;
    return [{ x: a.x + low * dx, y: a.y + low * dy }, { x: a.x + high * dx, y: a.y + high * dy }];
}

/** Crossing point of two segments, or null. */
export function segmentCrossing(ax, ay, bx, by, cx, cy, dx, dy) {
    const denominator = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
    if (denominator === 0) return null;
    const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / denominator;
    const u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / denominator;
    if (t < 0 || t > 1 || u < 0 || u > 1) return null;
    return { x: ax + t * (bx - ax), y: ay + t * (by - ay), angle: Math.atan2(by - ay, bx - ax) };
}

/**
 * All crossings of two lines. angle: direction of the first line there; crossedAngle: direction of the second line;
 * along: meters from the start of the first line to the crossing.
 */
export function lineCrossings(first, second) {
    const crossings = [];
    let start = 0;
    for (let i = 0; i + 3 < first.length; i += 2) {
        for (let j = 0; j + 3 < second.length; j += 2) {
            const crossing = segmentCrossing(first[i], first[i + 1], first[i + 2], first[i + 3], second[j], second[j + 1], second[j + 2], second[j + 3]);
            if (crossing) {
                const crossedAngle = Math.atan2(second[j + 3] - second[j + 1], second[j + 2] - second[j]);
                crossings.push({ ...crossing, crossedAngle, along: start + Math.hypot(crossing.x - first[i], crossing.y - first[i + 1]) });
            }
        }
        start += Math.hypot(first[i + 2] - first[i], first[i + 3] - first[i + 1]);
    }
    return crossings;
}

/** Sine of the angle between two directions (radians): 1 at a right angle, 0 when parallel. */
export const crossingSine = (angle, other) => Math.abs(Math.sin(angle - other));

/** Part of a line between the distances from and to (meters along the line); null when it is empty. */
export function subLine(flat, lengths, from, to) {
    const first = pointAlong(flat, lengths, from);
    const last = pointAlong(flat, lengths, to);
    if (!first || !last || to <= from) return null;
    const inner = [];
    lengths.forEach((length, i) => {
        if (length > from && length < to) inner.push(flat[2 * i], flat[2 * i + 1]);
    });
    return [first.x, first.y, ...inner, last.x, last.y];
}

/** Points along a line every step meters from offset on, with the direction of the line there (radians). */
export function walkLine(flat, step, offset = 0) {
    const result = [];
    let start = 0;
    let target = offset;
    for (let i = 0; i + 3 < flat.length; i += 2) {
        const [ax, ay, bx, by] = [flat[i], flat[i + 1], flat[i + 2], flat[i + 3]];
        const length = Math.hypot(bx - ax, by - ay);
        const angle = Math.atan2(by - ay, bx - ax);
        for (; target <= start + length && length > 0; target += step) {
            const t = (target - start) / length;
            result.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, angle });
        }
        start += length;
    }
    return result;
}

/** Distance from the segment (ax, ay)-(bx, by) to the axis-aligned rectangle |x| <= hw, |y| <= hh; 0 when they touch. */
function segmentRectDistance(ax, ay, bx, by, hw, hh) {
    // Liang-Barsky: does the segment enter the rectangle?
    const dx = bx - ax;
    const dy = by - ay;
    let low = 0;
    let high = 1;
    const clips = [[-dx, ax + hw], [dx, hw - ax], [-dy, ay + hh], [dy, hh - ay]];
    const enters = clips.every(([p, q]) => {
        if (p === 0) return q >= 0;
        const t = q / p;
        if (p < 0) low = Math.max(low, t);
        else high = Math.min(high, t);
        return low <= high;
    });
    if (enters) return 0;
    const pointToRect = (x, y) => Math.hypot(Math.max(Math.abs(x) - hw, 0), Math.max(Math.abs(y) - hh, 0));
    const corners = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
    return Math.min(
        pointToRect(ax, ay), pointToRect(bx, by),
        ...corners.map(([x, y]) => distanceToSegment(x, y, ax, ay, bx, by)),
    );
}

/** Exact distance from a rotated rectangle to a segment; 0 when the segment touches or crosses it. */
export function boxSegmentDistance(box, ax, ay, bx, by) {
    const cos = Math.cos(-box.angle);
    const sin = Math.sin(-box.angle);
    const local = (x, y) => [(x - box.x) * cos - (y - box.y) * sin, (x - box.x) * sin + (y - box.y) * cos];
    const [lax, lay] = local(ax, ay);
    const [lbx, lby] = local(bx, by);
    return segmentRectDistance(lax, lay, lbx, lby, box.w / 2, box.h / 2);
}

/** Area of a polygon (flat points), always positive. */
export function polygonArea(flat) {
    let sum = 0;
    for (let i = 0, j = flat.length - 2; i < flat.length; j = i, i += 2) sum += flat[j] * flat[i + 1] - flat[i] * flat[j + 1];
    return Math.abs(sum) / 2;
}

/** Mean of the corners of a polygon (flat points). */
export function polygonCenter(flat) {
    let x = 0;
    let y = 0;
    for (let i = 0; i < flat.length; i += 2) {
        x += flat[i];
        y += flat[i + 1];
    }
    return { x: (2 * x) / flat.length, y: (2 * y) / flat.length };
}

/** True when the segment crosses an edge of the polygon or lies inside it. */
export function segmentTouchesPolygon(ax, ay, bx, by, flat) {
    if (pointInPolygon(ax, ay, flat) || pointInPolygon(bx, by, flat)) return true;
    for (let i = 0, j = flat.length - 2; i < flat.length; j = i, i += 2) {
        if (segmentCrossing(ax, ay, bx, by, flat[j], flat[j + 1], flat[i], flat[i + 1])) return true;
    }
    return false;
}

/** Cumulated lengths of a line: lengths[i] = meters from the start to point i. */
export function lineLengths(flat) {
    const lengths = [0];
    for (let i = 2; i < flat.length; i += 2) {
        lengths.push(lengths[lengths.length - 1] + Math.hypot(flat[i] - flat[i - 2], flat[i + 1] - flat[i - 1]));
    }
    return lengths;
}

/** Point at distance meters along the line with the direction there (radians); null outside the line. */
export function pointAlong(flat, lengths, distance) {
    if (lengths.length < 2 || distance < 0 || distance > lengths[lengths.length - 1]) return null;
    let index = 1;
    while (index < lengths.length - 1 && lengths[index] < distance) ++index;
    const segment = lengths[index] - lengths[index - 1];
    const t = segment === 0 ? 0 : (distance - lengths[index - 1]) / segment;
    const [ax, ay, bx, by] = [flat[2 * index - 2], flat[2 * index - 1], flat[2 * index], flat[2 * index + 1]];
    return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, angle: Math.atan2(by - ay, bx - ax) };
}

/**
 * Part of the polygon subject (flat points, any shape) inside the convex polygon clip (Sutherland-Hodgman).
 * A concave subject that the clip cuts into several pieces gives one ring with zero-width bridges between them.
 */
export function clipToConvex(subject, clip) {
    const turn = Math.sign(polygonSignedArea(clip)) || 1;
    let result = subject;
    for (let i = 0, j = clip.length - 2; i < clip.length && result.length >= 6; j = i, i += 2) {
        const [ax, ay, bx, by] = [clip[j], clip[j + 1], clip[i], clip[i + 1]];
        const inside = (x, y) => turn * ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) >= 0;
        const crossing = (px, py, qx, qy) => {
            const p = (bx - ax) * (py - ay) - (by - ay) * (px - ax);
            const q = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax);
            const t = p / (p - q);
            return [px + (qx - px) * t, py + (qy - py) * t];
        };
        const input = result;
        result = [];
        for (let k = 0, l = input.length - 2; k < input.length; l = k, k += 2) {
            const [px, py, qx, qy] = [input[l], input[l + 1], input[k], input[k + 1]];
            const qInside = inside(qx, qy);
            if (qInside !== inside(px, py)) result.push(...crossing(px, py, qx, qy));
            if (qInside) result.push(qx, qy);
        }
    }
    return result.length >= 6 ? result : [];
}

function polygonSignedArea(flat) {
    let sum = 0;
    for (let i = 0, j = flat.length - 2; i < flat.length; j = i, i += 2) sum += flat[j] * flat[i + 1] - flat[i] * flat[j + 1];
    return sum / 2;
}

/** Moves every corner of a polygon toward its center by margin meters (shrinks a convex field). */
export function shrinkPolygon(flat, margin) {
    const center = polygonCenter(flat);
    const result = [];
    for (let i = 0; i < flat.length; i += 2) {
        const dx = flat[i] - center.x;
        const dy = flat[i + 1] - center.y;
        const length = Math.hypot(dx, dy);
        const factor = length > margin ? (length - margin) / length : 0;
        result.push(center.x + dx * factor, center.y + dy * factor);
    }
    return result;
}
