import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENT_TYPE } from '../mapDocument.js';
import { chosenKinds, FIELD_KINDS, fillWithFields, longestEdgeAngle, suggestedFieldSize } from './fieldFill.js';
import { clipToConvex, polygonArea } from './geometry.js';
import { createRandom } from './random.js';

const counter = () => {
    let next = 0;
    return () => `f${++next}`;
};
const square = [0, 0, 100, 0, 100, 100, 0, 100];
const options = (seed, extra = {}) => ({
    cellM: 30, angleDeg: 20, gapM: 2, hedge: true, kinds: FIELD_KINDS, random: createRandom(seed), newId: counter(), ...extra,
});

test('a square is cut into fields of one group; same seed, same fields', () => {
    const fields = fillWithFields([square], options(4));
    assert.ok(fields.length >= 8, `${fields.length} fields`);
    assert.deepEqual(fillWithFields([square], options(4)), fields);
    assert.ok(fields.every((field) => field.type === ELEMENT_TYPE.AREA && field.groupId === 'f1' && field.stroke));
    assert.ok(new Set(fields.map((field) => field.fill.pattern.base)).size > 1, 'fields keep different looks');
    fields.forEach((field) => {
        for (let i = 0; i < field.points.length; i += 2) {
            assert.ok(field.points[i] >= -1e-6 && field.points[i] <= 100 + 1e-6 && field.points[i + 1] >= -1e-6 && field.points[i + 1] <= 100 + 1e-6);
        }
    });
    const covered = fields.reduce((sum, field) => sum + polygonArea(field.points), 0);
    assert.ok(covered > 6000 && covered < 10000, `covered ${covered}`);
});

test('a concave outline keeps its fields inside; no hedge, no gap on request', () => {
    const shapeL = [0, 0, 60, 0, 60, 20, 20, 20, 20, 60, 0, 60];
    const fields = fillWithFields([shapeL], options(9, { cellM: 12, gapM: 0, hedge: false }));
    assert.ok(fields.length > 3);
    const EPSILON = 1e-6;
    const insideL = (x, y) => (x >= -EPSILON && y >= -EPSILON && ((x <= 60 + EPSILON && y <= 20 + EPSILON) || (x <= 20 + EPSILON && y <= 60 + EPSILON)));
    fields.forEach((field) => {
        for (let i = 0; i < field.points.length; i += 2) assert.ok(insideL(field.points[i], field.points[i + 1]), `${field.points[i]}, ${field.points[i + 1]}`);
        assert.equal(field.stroke, null);
    });
    const covered = fields.reduce((sum, field) => sum + polygonArea(field.points), 0);
    assert.ok(covered <= polygonArea(shapeL) + EPSILON && covered > 0.8 * polygonArea(shapeL), `covered ${covered}`);
});

test('only the chosen kinds; nothing without outline or kinds', () => {
    const kinds = chosenKinds(['pasture']);
    assert.deepEqual(kinds, [['pasture', 1]]);
    const fields = fillWithFields([square], options(2, { kinds }));
    assert.ok(fields.every((field) => field.fill.pattern.base === fields[0].fill.pattern.base));
    assert.deepEqual(fillWithFields([], options(2)), []);
    assert.deepEqual(fillWithFields([square], options(2, { kinds: [] })), []);
});

test('suggestions: about three fields across, along the longest edge', () => {
    assert.equal(suggestedFieldSize(square), 33);
    assert.equal(suggestedFieldSize([0, 0, 10, 0, 10, 10]), 8);
    assert.equal(longestEdgeAngle([0, 0, 50, 50, 30, 40]), 45);
});

test('clipping to a convex polygon', () => {
    const triangle = [0, 0, 100, 0, 0, 100];
    assert.equal(polygonArea(clipToConvex(square, triangle)), 5000);
    assert.equal(polygonArea(clipToConvex(square, [...triangle].reverse().flatMap((_, i, all) => (i % 2 === 0 ? [all[i + 1], all[i]] : [])))), 5000);
    assert.deepEqual(clipToConvex(square, [200, 200, 300, 200, 300, 300]), []);
});

test('a bay narrower than a field gives no hedge across it', () => {
    const shapeU = [0, 0, 60, 0, 60, 60, 40, 60, 40, 10, 20, 10, 20, 60, 0, 60];
    const inBay = (x, y) => x > 20 + 1e-6 && x < 40 - 1e-6 && y > 10 + 1e-6;
    for (let seed = 1; seed <= 10; ++seed) {
        const fields = fillWithFields([shapeU], options(seed, { cellM: 30, gapM: 0 }));
        assert.ok(fields.length > 0);
        fields.forEach((field) => {
            const { points } = field;
            for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
                assert.ok(!inBay((points[i] + points[j]) / 2, (points[i + 1] + points[j + 1]) / 2), `seed ${seed}: edge over the bay`);
            }
        });
    }
});
