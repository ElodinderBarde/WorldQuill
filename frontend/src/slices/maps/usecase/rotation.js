// Turning a selection about its middle. Lines (paths, areas, strokes with all merged parts) turn point by point;
// stamps move their centre and add the angle to their own rotation; notes only move (the text stays upright).

import { ELEMENT_TYPE } from './mapDocument.js';
import { elementParts } from './shapes.js';
import { normalizeRotation } from './stamps.js';

const RADIANS_PER_DEGREE = Math.PI / 180;
const QUARTER_TURN = 90;
/** Angle step of the rotate handle with Shift. */
export const ROTATION_SNAP_DEGREES = 15;

/** Bounding box of the selection in meters: { x0, y0, x1, y1 }, or null without elements. A stamp counts with its turning circle. */
export function selectionBounds(elements) {
    const boxes = elements.flatMap((element) => {
        if (element.points) {
            const flat = elementParts(element).flat();
            const xs = flat.filter((_, index) => index % 2 === 0);
            const ys = flat.filter((_, index) => index % 2 === 1);
            return xs.length ? [{ x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }] : [];
        }
        const reach = element.type === ELEMENT_TYPE.STAMP ? Math.hypot(element.w, element.h) / 2 : 0;
        return [{ x0: element.x - reach, y0: element.y - reach, x1: element.x + reach, y1: element.y + reach }];
    });
    if (boxes.length === 0) return null;
    return {
        x0: Math.min(...boxes.map((box) => box.x0)), y0: Math.min(...boxes.map((box) => box.y0)),
        x1: Math.max(...boxes.map((box) => box.x1)), y1: Math.max(...boxes.map((box) => box.y1)),
    };
}

/** Middle of the selection: { x, y }, or null. */
export function selectionCenter(elements) {
    const box = selectionBounds(elements);
    return box ? { x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2 } : null;
}

/** Point turned by degrees (clockwise on the screen, y points down) about the centre. */
export function rotatePoint(x, y, degrees, center) {
    const angle = degrees * RADIANS_PER_DEGREE;
    const dx = x - center.x;
    const dy = y - center.y;
    return { x: center.x + dx * Math.cos(angle) - dy * Math.sin(angle), y: center.y + dx * Math.sin(angle) + dy * Math.cos(angle) };
}

function rotateFlat(flat, degrees, center) {
    const result = [];
    for (let index = 0; index < flat.length; index += 2) {
        const point = rotatePoint(flat[index], flat[index + 1], degrees, center);
        result.push(point.x, point.y);
    }
    return result;
}

/** One element turned about the centre. */
export function rotateElement(element, degrees, center) {
    if (element.points) {
        const turned = { ...element, points: rotateFlat(element.points, degrees, center) };
        if (element.parts) turned.parts = element.parts.map((part) => rotateFlat(part, degrees, center));
        return turned;
    }
    const position = rotatePoint(element.x, element.y, degrees, center);
    if (element.type === ELEMENT_TYPE.STAMP) return { ...element, ...position, rotation: normalizeRotation(element.rotation + degrees) };
    return { ...element, ...position };
}

/** All elements turned about the middle of the selection. */
export function rotateSelection(elements, degrees) {
    const center = selectionCenter(elements);
    return center ? elements.map((element) => rotateElement(element, degrees, center)) : elements;
}

/** Key R: stamps alone turn each in place; with drawn elements the whole selection turns about its middle. */
export function quarterTurn(elements) {
    if (elements.every((element) => element.type === ELEMENT_TYPE.STAMP)) {
        return elements.map((stamp) => ({ ...stamp, rotation: normalizeRotation(stamp.rotation + QUARTER_TURN) }));
    }
    return rotateSelection(elements, QUARTER_TURN);
}

/** Angle of the rotate handle from its start point to the pointer, about the centre; with snap in whole steps. */
export function handleAngle(center, start, pointer, snap) {
    const degrees = (Math.atan2(pointer.y - center.y, pointer.x - center.x) - Math.atan2(start.y - center.y, start.x - center.x)) / RADIANS_PER_DEGREE;
    return snap ? Math.round(degrees / ROTATION_SNAP_DEGREES) * ROTATION_SNAP_DEGREES : degrees;
}
