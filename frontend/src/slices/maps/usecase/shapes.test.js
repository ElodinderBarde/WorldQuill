import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ELEMENT_TYPE } from './mapDocument.js';
import {
    canMerge, closeRing, DRAW_SHAPE, elementParts, mergeElements, roundCorners, sameDirection, shapeOutline, translateParts,
} from './shapes.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);
const xs = (flat) => flat.filter((_, i) => i % 2 === 0);
const ys = (flat) => flat.filter((_, i) => i % 2 === 1);

test('a line has its two end points', () => {
    assert.deepEqual(shapeOutline(DRAW_SHAPE.LINE, { x: 1, y: 2 }, { x: 5, y: 2 }), { points: [1, 2, 5, 2], closed: false });
});

test('rectangle and ellipse fill the dragged box in any direction', () => {
    const rect = shapeOutline(DRAW_SHAPE.RECT, { x: 10, y: 8 }, { x: 4, y: 2 });
    assert.deepEqual(rect, { points: [4, 2, 10, 2, 10, 8, 4, 8], closed: true });
    const ellipse = shapeOutline(DRAW_SHAPE.ELLIPSE, { x: 0, y: 0 }, { x: 10, y: 4 }).points;
    near(Math.max(...xs(ellipse)), 10);
    near(Math.min(...ys(ellipse)), 0);
});

test('Shift makes the box square', () => {
    const square = shapeOutline(DRAW_SHAPE.RECT, { x: 0, y: 0 }, { x: 6, y: -2 }, true).points;
    assert.deepEqual(square, [0, -6, 6, -6, 6, 0, 0, 0]);
});

test('a star alternates outer and inner points and starts at the top', () => {
    const star = shapeOutline(DRAW_SHAPE.STAR, { x: 0, y: 0 }, { x: 10, y: 10 }).points;
    assert.equal(star.length, 20);
    near(star[0], 5);
    near(star[1], 0);
});

test('closeRing ends on the first point', () => {
    assert.deepEqual(closeRing([0, 0, 1, 0, 1, 1]), [0, 0, 1, 0, 1, 1, 0, 0]);
});

test('rounding keeps an open line on its end points and cuts the corner', () => {
    const corner = [0, 0, 10, 0, 10, 10];
    const rounded = roundCorners(corner, false, 1);
    assert.deepEqual(rounded.slice(0, 2), [0, 0]);
    assert.deepEqual(rounded.slice(-2), [10, 10]);
    assert.ok(!rounded.some((value, i) => i % 2 === 0 && value === 10 && rounded[i + 1] === 0), 'the sharp corner is gone');
    assert.deepEqual(roundCorners(corner, false, 0), corner);
});

test('rounding a closed square stays inside its box', () => {
    const rounded = roundCorners([0, 0, 10, 0, 10, 10, 0, 10], true, 0.5);
    assert.ok(Math.max(...xs(rounded)) <= 10 && Math.min(...xs(rounded)) >= 0);
    assert.ok(rounded.length > 8);
});

test('rings get the same turning direction', () => {
    const clockwise = [0, 0, 0, 10, 10, 10, 10, 0];
    const counter = [0, 0, 10, 0, 10, 10, 0, 10];
    assert.deepEqual(sameDirection(counter), counter);
    assert.deepEqual(sameDirection(clockwise), [10, 0, 10, 10, 0, 10, 0, 0]);
});

const area = (id, points, extra = {}) => ({ id, type: ELEMENT_TYPE.AREA, points, fill: { mode: 'COLOR', color: id }, stroke: null, ...extra });
const stroke = (id, points) => ({ id, type: ELEMENT_TYPE.STROKE, points, brush: { color: id } });

test('merged areas keep the first fill and collect all rings', () => {
    const merged = mergeElements([area('a', [0, 0, 2, 0, 2, 2]), area('b', [5, 5, 5, 7, 7, 7], { parts: [[9, 9, 10, 9, 10, 10]] })]);
    assert.equal(merged.id, 'a');
    assert.equal(merged.fill.color, 'a');
    assert.equal(elementParts(merged).length, 3);
});

test('only areas with areas and strokes with strokes merge', () => {
    assert.equal(canMerge([area('a', [0, 0, 1, 0, 1, 1])]), false);
    assert.equal(canMerge([area('a', [0, 0, 1, 0, 1, 1]), stroke('b', [0, 0, 1, 1])]), false);
    assert.equal(canMerge([stroke('a', [0, 0, 1, 1]), stroke('b', [2, 2, 3, 3])]), true);
    assert.throws(() => mergeElements([stroke('a', [0, 0])]));
});

test('moving a merged element moves all parts', () => {
    const merged = mergeElements([stroke('a', [0, 0, 1, 1]), stroke('b', [2, 2, 3, 3])]);
    assert.deepEqual(translateParts(merged, 1, -1).parts, [[3, 1, 4, 2]]);
});

test('blend strokes merge only with blend strokes', () => {
    const blend = (id) => ({ ...stroke(id, [0, 0, 1, 1]), brush: { mode: 'BLEND' } });
    assert.equal(canMerge([blend('a'), blend('b')]), true);
    assert.equal(canMerge([blend('a'), stroke('b', [0, 0, 1, 1])]), false);
});
