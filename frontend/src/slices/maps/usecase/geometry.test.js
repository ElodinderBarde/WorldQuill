import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    cellLabel, columnName, GRID_SHAPE, hexCorners, hexesInView, hexToPoint, pointToHex, snapStamp, snapToCellCenter,
    snapToVertex, squareGridLines,
} from './grid.js';
import { clampStampSize, createStamp, defaultStampSize, normalizeRotation } from './stamps.js';
import { bounds, pathLength, polygonArea, simplify, stampPositions, translate } from './strokes.js';

const square = { shape: GRID_SHAPE.SQUARE, cellM: 1.5 };
const hex = { shape: GRID_SHAPE.HEX, cellM: 1.5 };
const near = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) <= tolerance, `${a} != ${b}`);

test('square snapping: centres, corners and stamps with even footprint', () => {
    assert.deepEqual(snapToCellCenter(square, 2.0, 0.1), { x: 2.25, y: 0.75 });
    assert.deepEqual(snapToVertex(square, 2.0, 0.1), { x: 1.5, y: 0 });
    assert.deepEqual(snapStamp(square, 2.0, 2.0, 2, 1), { x: 1.5, y: 2.25 });
});

test('hex round trip: the centre of a hex lies in that hex', () => {
    for (const [q, r] of [[0, 0], [3, -2], [-4, 5], [7, 7]]) {
        const center = hexToPoint(q, r, 1.5);
        assert.deepEqual(pointToHex(center.x, center.y, 1.5), { q, r });
    }
});

test('hex cells have the given distance between flat sides', () => {
    const a = hexToPoint(0, 0, 1.5);
    const b = hexToPoint(1, 0, 1.5);
    near(Math.hypot(b.x - a.x, b.y - a.y), 1.5);
    assert.equal(hexCorners(0, 0, 1.5).length, 6);
    const snapped = snapToCellCenter(hex, 1.4, 0.1);
    near(snapped.x, b.x);
});

test('grid lines and hexes cover the view', () => {
    const lines = squareGridLines(1.5, { x: 0.5, y: 0, width: 4, height: 3 });
    assert.deepEqual(lines.xs, [1.5, 3, 4.5]);
    assert.deepEqual(lines.ys, [0, 1.5, 3]);
    const hexes = hexesInView(1.5, { x: 0, y: 0, width: 6, height: 6 });
    assert.ok(hexes.some(({ q, r }) => q === 0 && r === 0));
    assert.ok(hexes.length > 10 && hexes.length < 200);
});

test('cell labels like a spreadsheet', () => {
    assert.equal(columnName(0), 'A');
    assert.equal(columnName(25), 'Z');
    assert.equal(columnName(26), 'AA');
    assert.equal(cellLabel(square, 3.1, 0.2), 'C1');
    assert.equal(cellLabel(hex, 0, 0), 'q 0 / r 0');
});

const house = { id: 7, sizeMinMeters: 5, sizeMaxMeters: 9, footprintCellsWide: 4, footprintCellsHigh: 3 };

test('stamp size comes from the footprint and respects the limits of the asset', () => {
    const size = defaultStampSize(house, 1.5);
    near(size.w, 6);
    near(size.h, 4.5);
    const tooBig = clampStampSize(house, 20, 10);
    assert.equal(tooBig.clamped, true);
    near(tooBig.w, 9);
    near(tooBig.h, 4.5);
    const tooSmall = clampStampSize(house, 1, 1);
    near(tooSmall.w, 5);
    assert.equal(clampStampSize(house, 6, 4).clamped, false);
});

test('a stamp follows the aspect ratio of its picture', () => {
    const stamp = createStamp({ id: 'a', asset: house, x: 1, y: 2, cellMeters: 1.5, aspect: 2 });
    near(stamp.w / stamp.h, 2);
    assert.equal(stamp.assetId, 7);
    assert.equal(normalizeRotation(-90), 270);
    assert.equal(normalizeRotation(725), 5);
});

test('brush tips are stamped at even distances along the path', () => {
    const positions = stampPositions([0, 0, 1, 0, 1, 1], 0.5);
    assert.deepEqual(positions.map((p) => [p.x, p.y]), [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1]]);
    assert.equal(stampPositions([2, 3], 1).length, 1);
    near(pathLength([0, 0, 3, 4]), 5);
});

test('simplify removes points on a straight line and keeps corners', () => {
    const flat = [0, 0, 1, 0.001, 2, 0, 2, 1, 2, 2];
    assert.deepEqual(simplify(flat, 0.01), [0, 0, 2, 0, 2, 2]);
});

test('bounds, translate and polygon area', () => {
    assert.deepEqual(bounds([1, 2, 4, 6]), { x: 1, y: 2, width: 3, height: 4 });
    assert.deepEqual(translate([1, 2, 3, 4], 1, -1), [2, 1, 4, 3]);
    near(polygonArea([0, 0, 4, 0, 4, 3, 0, 3]), 12);
});
