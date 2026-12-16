import { test } from 'node:test';
import assert from 'node:assert/strict';

import { FILL_MODE } from './mapDocument.js';
import { featherBlurPixels, REGION_TYPES, regionFill, regionType } from './regions.js';

test('every region type has a unique id and a pattern', () => {
    assert.equal(new Set(REGION_TYPES.map((region) => region.id)).size, REGION_TYPES.length);
    REGION_TYPES.forEach((region) => assert.ok(region.style.pattern && region.style.base));
});

test('a region fill grows pattern and soft edge with the map', () => {
    const desert = regionType('desert');
    const small = regionFill(desert, { widthM: 60, heightM: 40 });
    assert.equal(small.mode, FILL_MODE.PATTERN);
    assert.equal(small.pattern.tileSize, desert.style.tileSize);
    assert.equal(small.region, 'desert');
    const world = regionFill(desert, { widthM: 30000, heightM: 45000 }, 0.8);
    assert.equal(world.pattern.tileSize, 300);
    assert.equal(world.featherM, 750);
    assert.equal(world.opacity, 0.8);
    assert.equal(regionType('unknown'), null);
});

test('the blur of a soft edge is half its width in pixels; no edge means no blur', () => {
    assert.equal(featherBlurPixels(10, 2), 10);
    assert.equal(featherBlurPixels(0, 2), 0);
    assert.equal(featherBlurPixels(undefined, 2), 0);
});
