import { test } from 'node:test';
import assert from 'node:assert/strict';

import { groupPlaces, placeLabel } from './placeGroups.js';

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

test('battlemaps form their own kind and show the place they belong to', () => {
    const tavern = { ...place(6, 'Taverne', 'BATTLEMAP', 'Aurelia'), parentName: 'Hochburg' };
    const groups = groupPlaces([place(3, 'Hochburg', 'CITY', 'Aurelia'), tavern]);

    assert.deepEqual(groups.map((group) => group.label), ['Aurelia · Städte', 'Aurelia · Battlemaps']);
    assert.equal(placeLabel(tavern), 'Taverne (Hochburg)');
    assert.equal(placeLabel(place(3, 'Hochburg', 'CITY', 'Aurelia')), 'Hochburg');
});

test('the preferred kind comes first', () => {
    const groups = groupPlaces([place(3, 'Hochburg', 'CITY', 'Aurelia'), place(6, 'Lichtung', 'BATTLEMAP', null)], new Map(), 'BATTLEMAP');

    assert.deepEqual(groups.map((group) => group.label), ['Ohne Fraktion · Battlemaps', 'Aurelia · Städte']);
});
