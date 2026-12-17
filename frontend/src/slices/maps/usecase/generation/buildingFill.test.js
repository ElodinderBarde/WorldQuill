import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENT_TYPE } from '../mapDocument.js';
import { fillWithBuildings } from './buildingFill.js';
import { boxCorners, boxesOverlap, pointInPolygon } from './geometry.js';
import { createRandom } from './random.js';

const counter = () => {
    let next = 0;
    return () => `b${++next}`;
};
const house = { id: 7, sizeMinMeters: 8, sizeMaxMeters: 10, footprintCellsWide: 2, footprintCellsHigh: 1 };
const square = [0, 0, 120, 0, 120, 120, 0, 120];
const options = (seed, extra = {}) => ({
    pickHouse: () => house, aspectOf: () => null, angleDeg: 15, gapM: 3, density: 1, random: createRandom(seed), newId: counter(), ...extra,
});
const boxOf = (stamp) => ({ x: stamp.x, y: stamp.y, w: stamp.w, h: stamp.h, angle: (stamp.rotation * Math.PI) / 180 });

test('houses fill the area inside the outline, without overlap, as one group; same seed, same houses', () => {
    const stamps = fillWithBuildings([square], options(3));
    assert.ok(stamps.length >= 20, `${stamps.length} houses`);
    assert.deepEqual(fillWithBuildings([square], options(3)), stamps);
    assert.ok(stamps.every((stamp) => stamp.type === ELEMENT_TYPE.STAMP && stamp.groupId === 'b1' && stamp.assetId === 7));
    stamps.forEach((stamp, index) => {
        assert.ok(boxCorners(boxOf(stamp)).every(([x, y]) => pointInPolygon(x, y, square)), 'inside');
        stamps.slice(index + 1).forEach((other) => assert.ok(!boxesOverlap(boxOf(stamp), boxOf(other)), 'no overlap'));
    });
});

test('no house stamp in the library or a too small area gives no houses', () => {
    assert.deepEqual(fillWithBuildings([square], options(1, { pickHouse: () => null })), []);
    assert.deepEqual(fillWithBuildings([[0, 0, 5, 0, 5, 5, 0, 5]], options(1)), []);
});

test('a lower density leaves plots free', () => {
    const full = fillWithBuildings([square], options(5)).length;
    const sparse = fillWithBuildings([square], options(5, { density: 0.3 })).length;
    assert.ok(sparse < full, `${sparse} < ${full}`);
});
