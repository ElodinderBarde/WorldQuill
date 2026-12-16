import { test } from 'node:test';
import assert from 'node:assert/strict';

import { hiddenKey, mergeLayout, positionsToSave } from './gridLayoutRules.js';

const DEFAULT_LAYOUT = [
    { id: 'a', x: 0, y: 0, w: 4, h: 2, label: 'A' },
    { id: 'b', x: 4, y: 0, w: 4, h: 2, label: 'B' },
];
const COLUMNS = 12;

test('a saved hidden item stays hidden; new items are shown', () => {
    const merged = mergeLayout(DEFAULT_LAYOUT, [{ id: 'a', x: 1, y: 1, w: 4, h: 2, hidden: true }], COLUMNS);
    assert.equal(merged.a.hidden, true);
    assert.equal(merged.a.label, 'A');
    assert.equal(merged.b.hidden, false);
    assert.equal(hiddenKey(merged), 'a');
});

test('saving keeps hidden items at their last position and applies a visibility change', () => {
    const merged = mergeLayout(DEFAULT_LAYOUT, [{ id: 'a', x: 1, y: 1, w: 4, h: 2, hidden: true }], COLUMNS);
    const read = [{ id: 'b', x: 8, y: 0, w: 4, h: 3 }];
    assert.deepEqual(positionsToSave(merged, read), [
        { id: 'a', x: 1, y: 1, w: 4, h: 2, hidden: true },
        { id: 'b', x: 8, y: 0, w: 4, h: 3, hidden: false },
    ]);
    const shown = positionsToSave(merged, read, { a: true, b: false });
    assert.equal(shown[0].hidden, false);
    assert.equal(shown[1].hidden, true);
});
