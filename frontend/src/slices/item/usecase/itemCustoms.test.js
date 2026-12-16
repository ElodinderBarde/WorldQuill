import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ITEM_ORIGIN, withOrigin, withSavedCustom } from './itemCustoms.js';

const ROPE = { id: 1, name: 'Seil', rarity: 'common', hidden: true, priceCopper: 100, origin: ITEM_ORIGIN.OWN };
const TORCH = { id: 2, name: 'Fackel', rarity: 'common', hidden: false, origin: ITEM_ORIGIN.OFFICIAL };

test('the origin filter keeps the items of the origin; empty keeps all', () => {
    assert.deepEqual(withOrigin([ROPE, TORCH], ITEM_ORIGIN.OFFICIAL), [TORCH]);
    assert.deepEqual(withOrigin([ROPE, TORCH], ''), [ROPE, TORCH]);
});

test('a saved custom changes name, rarity and note of its item and keeps the mark "hidden" and the price', () => {
    const saved = { id: 1, name: 'Elfenseil', catalogName: 'Seil', ownName: true, rarity: 'rare', catalogRarity: 'common',
        ownRarity: true, note: 'Höhle', hidden: false, priceCopper: 5 };
    const [rope, torch] = withSavedCustom([ROPE, TORCH], saved);
    assert.equal(rope.name, 'Elfenseil');
    assert.equal(rope.rarity, 'rare');
    assert.equal(rope.note, 'Höhle');
    assert.equal(rope.hidden, true);
    assert.equal(rope.priceCopper, 100);
    assert.equal(torch, TORCH);
});
