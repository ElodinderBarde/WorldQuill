import { test } from 'node:test';
import assert from 'node:assert/strict';

import { caveOf, caveRings, createCave, createRoughArea, isCave, ROUGH_MODE, terrainRings, withCaveRings } from './roughBrush.js';
import { polygonArea } from './strokes.js';

const BRUSH = { mode: ROUGH_MODE.CAVE, widthM: 4, roughness: 0.5, erase: false };
const LINE = [0, 0, 20, 0];

const boxOf = (rings) => {
    const xs = rings.flatMap((ring) => ring.filter((_, index) => index % 2 === 0));
    const ys = rings.flatMap((ring) => ring.filter((_, index) => index % 2 === 1));
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
const totalArea = (rings) => rings.reduce((sum, ring) => sum + polygonArea(ring), 0);

test('a stroke gives one rough ring around the line, about as wide as the brush', () => {
    const rings = caveRings([], LINE, BRUSH, 7);
    assert.equal(rings.length, 1);
    const box = boxOf(rings);
    assert.ok(box.x0 < -1 && box.x0 > -4, `left ${box.x0}`);
    assert.ok(box.x1 > 21 && box.x1 < 24, `right ${box.x1}`);
    assert.ok(box.y1 - box.y0 > 2 && box.y1 - box.y0 < 6.5, `height ${box.y1 - box.y0}`);
    // Not a straight band: the walls follow the line only roughly.
    const area = totalArea(rings);
    assert.ok(Math.abs(area - 24 * 4) > 1, `area ${area}`);
});

test('the same seed gives the same walls, another seed other walls', () => {
    assert.deepEqual(caveRings([], LINE, BRUSH, 7), caveRings([], LINE, BRUSH, 7));
    assert.notDeepEqual(caveRings([], LINE, BRUSH, 7), caveRings([], LINE, BRUSH, 8));
});

test('a crossing passage merges with the cave; a far one stays a ring of its own', () => {
    const first = caveRings([], LINE, BRUSH, 1);
    const crossing = caveRings(first, [10, -10, 10, 10], BRUSH, 2);
    assert.equal(crossing.length, 1);
    assert.ok(totalArea(crossing) > totalArea(first));
    const far = caveRings(first, [100, 100, 120, 100], BRUSH, 3);
    assert.equal(far.length, 2);
    assert.deepEqual(far[0], first[0]);
});

test('a loop keeps the rock in its middle as a hole; a terrain piece closes it', () => {
    const square = [0, 0, 30, 0, 30, 30, 0, 30, 0, 0];
    assert.equal(caveRings([], square, { ...BRUSH, roughness: 0.2 }, 4).length, 2);
    assert.equal(terrainRings(square, { ...BRUSH, roughness: 0.2 }, 4).length, 1);
});

test('erasing cuts the cave; erasing all of it leaves no ring', () => {
    const first = caveRings([], LINE, BRUSH, 1);
    const cut = caveRings(first, [10, -10, 10, 10], { ...BRUSH, widthM: 6, erase: true }, 2);
    assert.equal(cut.length, 2);
    assert.ok(totalArea(cut) < totalArea(first));
    assert.deepEqual(caveRings(first, LINE, { ...BRUSH, widthM: 20, roughness: 0, erase: true }, 2), []);
});

test('cave and terrain elements', () => {
    const rings = caveRings([], LINE, BRUSH, 1);
    const cave = createCave('c', rings);
    assert.ok(isCave(cave));
    assert.equal(cave.fill, null);
    assert.equal(caveOf({ elements: [{ id: 'x', type: 'AREA' }, cave] }), cave);
    assert.equal(withCaveRings(cave, []), null);
    const area = createRoughArea('a', rings, { areaFill: { mode: 'COLOR', color: '#123456' }, areaStroke: false });
    assert.ok(!isCave(area));
    assert.deepEqual(area.fill, { mode: 'COLOR', color: '#123456' });
    assert.deepEqual(area.parts, []);
});
