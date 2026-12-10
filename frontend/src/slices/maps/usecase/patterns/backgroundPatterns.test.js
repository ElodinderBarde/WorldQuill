import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    hash, normalizeStyle, parseColor, PATTERN_PRESETS, PATTERNS, patternColorAt, renderPatchPixels, renderPatternPixels,
    styleKey, valueNoise,
} from './backgroundPatterns.js';

// Reference with BigInt: the same 32-bit arithmetic as the C++ original (uint32 overflow).
function referenceHash(x, y, seed) {
    const mask = (1n << 32n) - 1n;
    const u32 = (value) => BigInt.asUintN(32, BigInt(value));
    let h = (u32(x) * 374761393n + u32(y) * 668265263n + u32(seed) * 2246822519n) & mask;
    h = ((h ^ (h >> 13n)) * 1274126177n) & mask;
    h ^= h >> 16n;
    return Number(h & 0xffffn) / 65535;
}

test('hash matches the 32-bit arithmetic of the slotcar original, also for negative values', () => {
    for (const [x, y, seed] of [[0, 0, 0], [1, 2, 3], [191, 7, 21], [-1, -5, 91], [100000, 3, 2246822519]]) {
        assert.equal(hash(x, y, seed), referenceHash(x, y, seed));
    }
});

test('value noise stays in 0..1 and repeats after one period', () => {
    for (let i = 0; i < 50; ++i) {
        const u = i / 50;
        const value = valueNoise(u, 0.3, 8, 5);
        assert.ok(value >= 0 && value <= 1);
        assert.ok(Math.abs(valueNoise(u, 0.3, 8, 5) - valueNoise(u + 1, 0.3, 8, 5)) < 1e-9);
    }
});

test('every pattern renders opaque pixels without NaN', () => {
    for (const { id } of PATTERNS) {
        const pixels = renderPatternPixels({ pattern: id, base: '#336699', accent: '#ccaa22', contrast: 0.7 }, 16);
        assert.equal(pixels.length, 16 * 16 * 4);
        for (let i = 3; i < pixels.length; i += 4) assert.equal(pixels[i], 255, `${id} alpha`);
    }
});

test('patterns are deterministic', () => {
    const style = PATTERN_PRESETS.find((preset) => preset.id === 'cobblestone').style;
    assert.deepEqual(renderPatternPixels(style, 24), renderPatternPixels(style, 24));
});

test('contrast 0 gives the plain base colour', () => {
    const pixels = renderPatternPixels({ pattern: 'brick', base: '#102030', accent: '#ffffff', contrast: 0 }, 8);
    assert.deepEqual([...pixels.subarray(0, 4)], [16, 32, 48, 255]);
});

test('tiles have no seam: neighbouring pixels across the edge differ like neighbours inside', () => {
    const size = 64;
    const style = { pattern: 'marble', base: '#e8e4de', accent: '#595959', contrast: 0.7 };
    const at = (x, y) => patternColorAt(style, (((x % size) + size) % size + 0.5) / size, (y + 0.5) / size);
    const difference = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
    let across = 0;
    let inside = 0;
    for (let y = 0; y < size; ++y) {
        across += difference(at(size - 1, y), at(size, y));
        inside += difference(at(size / 2 - 1, y), at(size / 2, y));
    }
    assert.ok(across < inside * 3 + size * 6, `seam ${across} vs inside ${inside}`);
});

test('patches are transparent without patch strength', () => {
    const pixels = renderPatchPixels({ pattern: 'grass', patches: 0 }, 8);
    assert.ok(pixels.every((value) => value === 0));
    const strong = renderPatchPixels({ pattern: 'grass', patches: 1 }, 8);
    assert.ok(strong.some((value, i) => i % 4 === 3 && value > 0));
});

test('colours and styles are normalised', () => {
    assert.deepEqual(parseColor('#0B7A33'), { r: 11, g: 122, b: 51, a: 255 });
    assert.deepEqual(parseColor('nonsense'), { r: 255, g: 0, b: 255, a: 255 });
    assert.equal(normalizeStyle({ pattern: 'lava-rock' }).pattern, 'plain');
    assert.equal(normalizeStyle({ contrast: 5 }).contrast, 1);
    assert.notEqual(styleKey({ pattern: 'grass' }), styleKey({ pattern: 'sand' }));
});

test('every preset uses a known pattern', () => {
    const ids = new Set(PATTERNS.map((pattern) => pattern.id));
    PATTERN_PRESETS.forEach((preset) => assert.ok(ids.has(preset.style.pattern), preset.id));
});
