import { test } from 'node:test';
import assert from 'node:assert/strict';

import { defaultMarkerLevel, hiddenLevels, isOnShownLevel, levelGroups, levelShown, toggleLevel } from './drawnMapLevels.js';

const objects = { key: 'objekte', level: 0, hiddenByDefault: false };
const walls = { key: 'mauern', level: 0, hiddenByDefault: false };
const upper = { key: 'og', level: 1, hiddenByDefault: true };
const sewer = { key: 'kanal', level: -1, hiddenByDefault: true };
const layers = [objects, walls, upper, sewer];

test('a map with one level has no level groups', () => {
    assert.deepEqual(levelGroups([objects, walls]), []);
    assert.deepEqual(hiddenLevels(null, 7, [objects, walls]), []);
});

test('groups go from the top level down', () => {
    const groups = levelGroups(layers);
    assert.deepEqual(groups.map((group) => group.level), [1, 0, -1]);
    assert.deepEqual(groups[1].layers, [objects, walls]);
});

test('levels other than the ground start hidden, with their markers', () => {
    assert.deepEqual(hiddenLevels(null, 7, layers), [1, -1]);
    assert.equal(isOnShownLevel({ level: 1 }, [1, -1]), false);
    assert.equal(isOnShownLevel({ level: 0 }, [1, -1]), true);
    assert.equal(isOnShownLevel({ level: null }, [1, -1]), true);
});

test('the level switch shows or hides all its layers', () => {
    const [top, ground] = levelGroups(layers);
    const shownTop = toggleLevel(null, 7, top);
    assert.equal(levelShown(shownTop, 7, top), true);
    const hiddenGround = toggleLevel(shownTop, 7, ground);
    assert.equal(levelShown(hiddenGround, 7, ground), false);
    assert.deepEqual(hiddenLevels(hiddenGround, 7, layers), [0, -1]);
});

test('a new marker gets the level when only one level is shown', () => {
    assert.equal(defaultMarkerLevel(null, 7, layers), 0);
    const [top] = levelGroups(layers);
    assert.equal(defaultMarkerLevel(toggleLevel(null, 7, top), 7, layers), null);
    assert.equal(defaultMarkerLevel(null, 7, [objects]), null);
});
