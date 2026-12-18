import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENT_TYPE } from '../mapDocument.js';
import { BUILDING_DENSITY, fillWithBuildings } from './buildingFill.js';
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

const assertInsideWithoutOverlap = (stamps, outline) => stamps.forEach((stamp, index) => {
    assert.ok(boxCorners(boxOf(stamp)).every(([x, y]) => pointInPolygon(x, y, outline)), 'inside');
    stamps.slice(index + 1).forEach((other) => assert.ok(!boxesOverlap(boxOf(stamp), boxOf(other)), 'no overlap'));
});

test('houses fill the area inside the outline, without overlap, as one group; same seed, same houses', () => {
    const stamps = fillWithBuildings([square], options(3));
    // 10 x 5 m houses with 3 m gap: at most 120 * 120 / (13 * 8) = 138 places; the old plot grid placed 57.
    assert.ok(stamps.length >= 120, `${stamps.length} houses`);
    assert.deepEqual(fillWithBuildings([square], options(3)), stamps);
    assert.ok(stamps.every((stamp) => stamp.type === ELEMENT_TYPE.STAMP && stamp.groupId === 'b1' && stamp.assetId === 7));
    assertInsideWithoutOverlap(stamps, square);
});

test('houses of mixed sizes keep the gap in a turned area', () => {
    const sizes = [6, 8, 10, 12, 14].map((longer, id) => ({ id, sizeMinMeters: longer - 2, sizeMaxMeters: longer, footprintCellsWide: 3, footprintCellsHigh: 2 }));
    const stamps = fillWithBuildings([square], options(2, { pickHouse: (random) => random.pick(sizes), angleDeg: 33 }));
    const builtArea = stamps.reduce((sum, stamp) => sum + stamp.w * stamp.h, 0);
    assert.ok(builtArea / (120 * 120) > 0.25, `${Math.round((builtArea / (120 * 120)) * 100)} % built`);
    const grown = stamps.map((stamp) => ({ ...boxOf(stamp), w: stamp.w + 2.99, h: stamp.h + 2.99 }));
    grown.forEach((box, index) => grown.slice(index + 1).forEach((other) => assert.ok(!boxesOverlap(box, other), 'gap kept')));
});

test('no house crosses the bay of a concave outline', () => {
    const ell = [0, 0, 100, 0, 100, 40, 40, 40, 40, 100, 0, 100];
    const stamps = fillWithBuildings([ell], options(4, { angleDeg: 45 }));
    assert.ok(stamps.length >= 40, `${stamps.length} houses`);
    assertInsideWithoutOverlap(stamps, ell);
    stamps.forEach((stamp) => assert.ok(!(stamp.x > 41 && stamp.y > 41), 'not in the bay'));
});

test('no house stamp in the library or a too small area gives no houses', () => {
    assert.deepEqual(fillWithBuildings([square], options(1, { pickHouse: () => null })), []);
    assert.deepEqual(fillWithBuildings([[0, 0, 5, 0, 5, 5, 0, 5]], options(1)), []);
});

test('the densities Dicht, Normal and Locker leave more and more places free', () => {
    const [dense, normal, loose] = [BUILDING_DENSITY.DENSE, BUILDING_DENSITY.NORMAL, BUILDING_DENSITY.LOOSE]
        .map((density) => fillWithBuildings([square], options(5, { density })).length);
    assert.ok(dense > normal && normal > loose, `${dense} > ${normal} > ${loose}`);
    assert.ok(fillWithBuildings([square], options(5, { density: 0.3 })).length < loose);
});
