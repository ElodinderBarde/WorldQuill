import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createRandom } from './generation/random.js';
import {
    DEFAULT_STAMP_BRUSH, footprintRadius, nearbyFootprints, presetAssets, scatterDab, STAMP_BRUSH_PRESETS, stampBrushPreset,
} from './stampBrush.js';

const asset = (id, key, extra = {}) => ({
    id, key: key == null ? null : `system-${key}`, name: key ?? 'Eigenes', section: 'DECO', style: 'Standard',
    sizeMinMeters: 4, sizeMaxMeters: 8, footprintCellsWide: 2, footprintCellsHigh: 2, ...extra,
});
const LIBRARY = [
    asset(1, 'hd-tree'), asset(2, 'hd-tree-small'), asset(3, 'ls-tree-oak-1'), asset(4, 'ls-tree-pine-2'),
    asset(5, 'hd-tree-group'), asset(6, 'hd-rock'), asset(7, 'hd-pebbles'), asset(8, 'ls-rock-1'),
    asset(9, 'brush-stones', { section: 'BRUSH' }), asset(10, 'tree-deciduous', { style: 'Simpel', name: 'Laubbaum' }),
];
const ids = (assets) => assets.map((entry) => entry.id).sort((a, b) => a - b);

function scatter({ seed = 1, settings = {}, occupied = [], presetId = 'FOREST_MEDIUM', center = { x: 50, y: 50 } } = {}) {
    const preset = stampBrushPreset(presetId);
    let next = 0;
    return scatterDab({
        center, settings: { ...DEFAULT_STAMP_BRUSH, ...settings }, preset, candidates: presetAssets(preset, LIBRARY), occupied,
        aspectOf: () => null, random: createRandom(seed), newId: () => `n${++next}`,
    });
}

/** Smallest distance between two stamps as share of the allowed distance (>= 1: the rule holds). */
function minimumSpacingShare(stamps, spacing) {
    let smallest = Infinity;
    stamps.forEach((a, i) => stamps.slice(i + 1).forEach((b) => {
        const share = Math.hypot(a.x - b.x, a.y - b.y) / ((footprintRadius(a) + footprintRadius(b)) * spacing);
        smallest = Math.min(smallest, share);
    }));
    return smallest;
}

test('presets take the named system stamps, ls-* by prefix', () => {
    assert.deepEqual(ids(presetAssets(stampBrushPreset('FOREST_DENSE'), LIBRARY)), [1, 2, 3, 4]);
    assert.deepEqual(ids(presetAssets(stampBrushPreset('ROCKS'), LIBRARY)), [6, 7, 8]);
});

test('without the named stamps a preset falls back to similar stamps, never to brushes', () => {
    const old = [asset(10, 'tree-deciduous', { name: 'Laubbaum' }), asset(11, null, { name: 'Felsbrocken' }), asset(9, 'brush-stones', { section: 'BRUSH' })];
    assert.deepEqual(ids(presetAssets(stampBrushPreset('FOREST_LIGHT'), old)), [10]);
    assert.deepEqual(ids(presetAssets(stampBrushPreset('ROCKS'), old)), [11]);
    assert.deepEqual(presetAssets(stampBrushPreset('BUSHES'), [asset(1, 'hd-tree')]), []);
});

test('every preset has a label and an unknown id gives the first preset', () => {
    STAMP_BRUSH_PRESETS.forEach((preset) => assert.ok(preset.label && preset.spacing > 0));
    assert.equal(stampBrushPreset('nope').id, STAMP_BRUSH_PRESETS[0].id);
});

test('a dab places stamps inside the brush circle with the minimum distance', () => {
    const stamps = scatter({ settings: { radiusM: 20 } });
    assert.ok(stamps.length > 3, `only ${stamps.length} stamps`);
    stamps.forEach((stamp) => {
        assert.ok(Math.hypot(stamp.x - 50, stamp.y - 50) <= 20 + 1e-9);
        assert.equal(stamp.type, 'STAMP');
        assert.ok(stamp.rotation >= 0 && stamp.rotation < 360);
    });
    assert.ok(minimumSpacingShare(stamps, stampBrushPreset('FOREST_MEDIUM').spacing) >= 1 - 1e-9);
});

test('the same seed gives the same stamps', () => {
    assert.deepEqual(scatter({ seed: 9 }), scatter({ seed: 9 }));
    assert.notDeepEqual(scatter({ seed: 9 }), scatter({ seed: 10 }));
});

test('a second pass over the same place adds no clumps', () => {
    const first = scatter({ seed: 3, settings: { radiusM: 15 } });
    const occupied = nearbyFootprints(first, new Set(ids(presetAssets(stampBrushPreset('FOREST_MEDIUM'), LIBRARY))), 50, 50, 15);
    assert.equal(occupied.length, first.length);
    const second = scatter({ seed: 4, settings: { radiusM: 15 }, occupied });
    assert.ok(minimumSpacingShare([...first, ...second], stampBrushPreset('FOREST_MEDIUM').spacing) >= 1 - 1e-9);
});

test('a dense forest holds more trees than a light one', () => {
    const count = (presetId) => scatter({ presetId, seed: 5, settings: { radiusM: 25 } }).length;
    assert.ok(count('FOREST_DENSE') > count('FOREST_LIGHT'));
});

test('size range, rotation and mirror follow the settings', () => {
    const stamps = scatter({ settings: { radiusM: 20, sizeMin: 1, sizeMax: 1, randomRotation: false, randomMirror: false } });
    stamps.forEach((stamp) => {
        assert.equal(Math.max(stamp.w, stamp.h), 8);
        assert.equal(stamp.rotation, 0);
        assert.ok(!('flipX' in stamp));
    });
});

test('no candidates, no stamps', () => {
    const preset = stampBrushPreset('BUSHES');
    const stamps = scatterDab({
        center: { x: 0, y: 0 }, settings: DEFAULT_STAMP_BRUSH, preset, candidates: [], occupied: [],
        aspectOf: () => null, random: createRandom(1), newId: () => 'x',
    });
    assert.deepEqual(stamps, []);
});

test('nearby footprints count only stamps of the preset within reach', () => {
    const elements = [
        { id: 'a', type: 'STAMP', assetId: 1, x: 0, y: 0, w: 4, h: 4 },
        { id: 'b', type: 'STAMP', assetId: 2, x: 100, y: 0, w: 4, h: 4 },
        { id: 'c', type: 'STAMP', assetId: 99, x: 1, y: 1, w: 4, h: 4 },
        { id: 'd', type: 'NOTE', x: 0, y: 0, text: '' },
    ];
    assert.deepEqual(nearbyFootprints(elements, new Set([1, 2]), 0, 0, 10), [{ x: 0, y: 0, r: 2 }]);
});
