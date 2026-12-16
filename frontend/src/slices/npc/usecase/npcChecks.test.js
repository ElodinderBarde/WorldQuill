import { test } from 'node:test';
import assert from 'node:assert/strict';

import { toggledAll, toggledId } from './npcChecks.js';

test('a click checks or unchecks one NPC', () => {
    const once = toggledId(new Set(), 4);
    assert.deepEqual([...once], [4]);
    assert.deepEqual([...toggledId(once, 4)], []);
});

test('the header box checks all loaded NPCs or clears them', () => {
    const npcs = [{ npcId: 1 }, { npcId: 2 }];
    assert.deepEqual([...toggledAll(new Set([1]), npcs)], [1, 2]);
    assert.deepEqual([...toggledAll(new Set([1, 2]), npcs)], []);
});
