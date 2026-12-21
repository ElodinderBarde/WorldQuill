import { test } from 'node:test';
import assert from 'node:assert/strict';

import { needsPictures } from './mapPictures.js';

test('maps that a viewer shows need pictures', () => {
    assert.equal(needsPictures({ type: 'VILLAGE', placeId: 11 }), true);
    assert.equal(needsPictures({ type: 'INTERIOR', placeId: null, sourceMapId: 4 }), true, 'interior of a town without place');
    assert.equal(needsPictures({ type: 'WORLD', placeId: null, worldId: 1 }), true, 'world map');
});

test('maps without binding need none', () => {
    assert.equal(needsPictures({ type: 'CAVE', placeId: null, worldId: null, sourceMapId: null }), false);
    assert.equal(needsPictures({ type: 'CITY', placeId: null, worldId: 1 }), false, 'a city map with world only is no world map');
    assert.equal(needsPictures(null), false);
});
