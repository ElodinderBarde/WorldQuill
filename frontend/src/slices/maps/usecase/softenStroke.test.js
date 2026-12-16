import { test } from 'node:test';
import assert from 'node:assert/strict';

import { SOFTEN_BLUR_SHARE, softenBlurMeters, softenPixelBox } from './strokes.js';

const scaleBy = (factor) => (x, y) => ({ x: x * factor, y: y * factor });

test('the blur of a soften stroke grows with brush size and strength', () => {
    assert.equal(softenBlurMeters({ sizeM: 4, opacity: 1 }), 4 * SOFTEN_BLUR_SHARE);
    assert.equal(softenBlurMeters({ sizeM: 4, opacity: 0.5 }), 2 * SOFTEN_BLUR_SHARE);
});

test('the pixel box holds the spots, their radius and twice the blur, cut to the canvas', () => {
    const box = softenPixelBox([{ x: 10, y: 10 }, { x: 20, y: 12 }], 5, 2, scaleBy(10), 1000, 1000);
    assert.deepEqual(box, { x: 91, y: 91, w: 118, h: 38 });
    assert.deepEqual(softenPixelBox([{ x: 0, y: 0 }], 5, 2, scaleBy(10), 1000, 1000), { x: 0, y: 0, w: 9, h: 9 });
    assert.equal(softenPixelBox([{ x: 500, y: 500 }], 5, 2, scaleBy(10), 1000, 1000), null);
    assert.equal(softenPixelBox([], 5, 2, scaleBy(10), 1000, 1000), null);
});
