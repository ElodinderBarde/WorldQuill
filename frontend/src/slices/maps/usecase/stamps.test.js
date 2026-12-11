import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    clampStretchedSize, isStretchable, isStretched, proportionalStamp, scaledStamp, STRETCH_LIMIT, stretchStamp,
} from './stamps.js';

const asset = (extra = {}) => ({
    id: 1, key: 'system-hd-tree', section: 'DECO', sizeMinMeters: 2, sizeMaxMeters: 10, footprintCellsWide: 2, footprintCellsHigh: 1, ...extra,
});
const stamp = (extra = {}) => ({ id: 's', type: 'STAMP', assetId: 1, x: 5, y: 5, w: 4, h: 2, rotation: 0, opacity: 1, ...extra });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('terrain, structures, hedges, walls and cliffs are stretchable, trees are not', () => {
    assert.ok(isStretchable(asset({ section: 'TERRAIN' })));
    assert.ok(isStretchable(asset({ section: 'STRUCTURE' })));
    assert.ok(isStretchable(asset({ key: 'system-hd-hedge' })));
    assert.ok(isStretchable(asset({ key: 'system-ls-wall-3' })));
    assert.ok(isStretchable(asset({ key: 'system-ls-cliff-1' })));
    assert.ok(!isStretchable(asset()));
    assert.ok(!isStretchable(asset({ key: null })));
    assert.ok(!isStretchable(null));
});

test('an uneven scale stretches a stretchable stamp and marks it', () => {
    const { stamp: result, clamped } = scaledStamp(stamp(), asset({ section: 'TERRAIN' }), 3, 1);
    near(result.w, 12);
    near(result.h, 2);
    assert.equal(result.stretched, true);
    assert.equal(clamped, false);
});

test('an even scale keeps a stamp proportional and without the field', () => {
    const { stamp: result } = scaledStamp(stamp(), asset({ section: 'TERRAIN' }), 2, 2);
    near(result.w, 8);
    near(result.h, 4);
    assert.ok(!('stretched' in result));
    assert.ok(!isStretched(result));
});

test('a stamp that is not stretchable keeps the old size rule', () => {
    const { stamp: result, clamped } = scaledStamp(stamp(), asset(), 5, 5);
    near(Math.max(result.w, result.h), 10);
    near(result.w / result.h, 2);
    assert.ok(clamped);
    assert.ok(!('stretched' in result));
});

test('a stretched stamp stays stretched with an even scale', () => {
    const { stamp: result } = scaledStamp(stamp({ w: 20, h: 2, stretched: true }), asset({ section: 'TERRAIN' }), 1.5, 1.5);
    near(result.w, 30);
    near(result.h, 3);
    assert.equal(result.stretched, true);
});

test('stretched sizes: the longer side up to the stretch limit, the shorter up to the asset maximum', () => {
    const limits = asset({ section: 'TERRAIN' });
    const long = clampStretchedSize(limits, 500, 1);
    near(long.w, 10 * STRETCH_LIMIT);
    near(long.h, 1);
    assert.ok(long.clamped);
    const wide = clampStretchedSize(limits, 30, 20);
    near(wide.w, 30);
    near(wide.h, 10);
    const free = clampStretchedSize(limits, 1, 40);
    assert.deepEqual(free, { w: 1, h: 40, clamped: false });
});

test('width and length of a stretched stamp change on their own', () => {
    const { stamp: result } = stretchStamp(stamp({ stretched: true }), asset({ section: 'TERRAIN' }), { h: 7 });
    near(result.w, 4);
    near(result.h, 7);
    assert.equal(result.stretched, true);
});

test('resetting the aspect ratio keeps the longer side and removes the field', () => {
    const result = proportionalStamp(stamp({ w: 30, h: 1, stretched: true }), asset({ section: 'TERRAIN' }), 2);
    near(result.w, 10);
    near(result.h, 5);
    assert.ok(!('stretched' in result));
    const footprint = proportionalStamp(stamp({ w: 1, h: 8, stretched: true }), asset({ section: 'TERRAIN' }), null);
    near(footprint.w, 8);
    near(footprint.h, 4);
});

test('a deleted asset has no limits', () => {
    const { stamp: result } = scaledStamp(stamp(), null, 2, 3);
    near(result.w, 8);
    near(result.h, 6);
});
