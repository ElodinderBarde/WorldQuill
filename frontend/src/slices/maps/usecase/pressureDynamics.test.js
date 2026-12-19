import { test } from 'node:test';
import assert from 'node:assert/strict';

import { dabFactors, penPressure, pressureAt, pressureProfile, usesPressure } from './pressureDynamics.js';
import { simplify, simplifyIndices } from './strokes.js';

test('only a pen gives a pressure', () => {
    assert.equal(penPressure({ pointerType: 'mouse', pressure: 0.5 }), null);
    assert.equal(penPressure({ pointerType: 'pen', pressure: 0.3 }), 0.3);
    assert.equal(penPressure({ pointerType: 'pen', pressure: 2 }), 1);
});

test('the factors go from the brush value without pressure to 1 at full pressure', () => {
    const brush = { pressureSize: 0.2, pressureOpacity: null };
    assert.equal(usesPressure(brush), true);
    assert.deepEqual(dabFactors(brush, 0), { size: 0.2, opacity: 1 });
    assert.deepEqual(dabFactors(brush, 1), { size: 1, opacity: 1 });
    assert.deepEqual(dabFactors(brush, null), { size: 1, opacity: 1 });
    assert.equal(usesPressure({}), false);
});

test('the profile follows the path length', () => {
    const profile = pressureProfile([0, 0, 1, 0, 3, 0], [0, 0.5, 1]);
    assert.equal(pressureAt(profile, 0), 0);
    assert.ok(Math.abs(pressureAt(profile, 2 / 3) - 0.75) < 1e-9);
    assert.equal(pressureAt(profile, 1), 1);
    assert.equal(pressureProfile([0, 0, 1, 0], [0.5]), null);
});

test('simplify keeps the same points as simplifyIndices', () => {
    const flat = [0, 0, 1, 0.01, 2, 0, 3, 2];
    const kept = simplifyIndices(flat, 0.1);
    assert.deepEqual(kept, [0, 2, 3]);
    assert.deepEqual(simplify(flat, 0.1), [0, 0, 2, 0, 3, 2]);
});
