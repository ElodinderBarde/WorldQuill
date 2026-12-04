// Zones (areas) on a map: polygon geometry and request mapping. Points are shares of the image (0 ... 1).

export const MIN_ZONE_POINTS = 3;
export const DEFAULT_ZONE_COLOR = 'red';
export const DEFAULT_ZONE_OPACITY = 0.35;
/** Opacity in percent for the slider; the backend refuses less than 5 %. */
export const ZONE_OPACITY_PERCENT = { min: 5, max: 100, step: 5 };
const PERCENT = 100;

export const toPercent = (opacity) => Math.round(opacity * PERCENT);
export const fromPercent = (percent) => percent / PERCENT;

/** SVG attribute "points" in the unit square (the SVG stretches over the image). */
export const zonePointsAttribute = (points) => points.map((point) => `${point.x},${point.y}`).join(' ');

/** Place of the name: the mean of the corners (good enough for the convex shapes of most areas). */
export function zoneCenter(points) {
    const sum = points.reduce((total, point) => ({ x: total.x + point.x, y: total.y + point.y }), { x: 0, y: 0 });
    return { x: sum.x / points.length, y: sum.y / points.length };
}

/** Ray casting: true if the point lies inside the polygon. */
export function containsPoint(points, point) {
    let inside = false;
    points.forEach((corner, index) => {
        const previous = points[(index + points.length - 1) % points.length];
        const crosses = (corner.y > point.y) !== (previous.y > point.y)
            && point.x < ((previous.x - corner.x) * (point.y - corner.y)) / (previous.y - corner.y) + corner.x;
        if (crosses) inside = !inside;
    });
    return inside;
}

/** Zone under the point; the newest zone is drawn on top, so it wins. null: no zone. */
export function zoneAt(zones, point) {
    return [...zones].reverse().find((zone) => containsPoint(zone.points, point)) ?? null;
}

export const toZoneRequest = (zone) => ({
    name: zone.name,
    color: zone.color || DEFAULT_ZONE_COLOR,
    opacity: zone.opacity ?? DEFAULT_ZONE_OPACITY,
    points: zone.points.map((point) => ({ x: point.x, y: point.y })),
    layerId: zone.layerId ?? null,
});
