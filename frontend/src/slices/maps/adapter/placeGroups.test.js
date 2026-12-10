import { test } from 'node:test';
import assert from 'node:assert/strict';

import { groupPlaces } from './placeGroups.js';

const place = (id, name, kind, factionName, worldId = 1) => ({ id, name, kind, factionName, worldId });

test('groups by faction, then cities, villages, places; without faction last', () => {
    const groups = groupPlaces([
        place(1, 'Zwiebach', 'VILLAGE', 'Aurelia'),
        place(2, 'Alumia', 'VILLAGE', 'Aurelia'),
        place(3, 'Hochburg', 'CITY', 'Aurelia'),
        place(4, 'Grotte', 'SITE', null),
        place(5, 'Eisenfels', 'CITY', 'Bergbund'),
    ]);

    assert.deepEqual(groups.map((group) => group.label),
        ['Aurelia · Städte', 'Aurelia · Dörfer', 'Bergbund · Städte', 'Ohne Fraktion · Orte']);
    assert.deepEqual(groups[1].places.map((entry) => entry.name), ['Alumia', 'Zwiebach']);
});

test('names the world only when places of several worlds are listed', () => {
    const worlds = new Map([[1, 'Aurelia'], [2, 'Nordmark']]);
    const groups = groupPlaces([place(1, 'A', 'CITY', null, 2), place(2, 'B', 'CITY', null, 1)], worlds);

    assert.deepEqual(groups.map((group) => group.label), ['Aurelia · Ohne Fraktion · Städte', 'Nordmark · Ohne Fraktion · Städte']);
});
