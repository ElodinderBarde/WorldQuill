import { test } from 'node:test';
import assert from 'node:assert/strict';

import { groupPlaces, placeKindOfLocation, placeLabel } from './placeGroups.js';

const place = (id, name, kind, factionName, worldId = 1) => ({ id, name, kind, factionName, worldId });

test('groups by faction, then cities, villages, hamlets, other places; without faction last', () => {
    const groups = groupPlaces([
        place(1, 'Zwiebach', 'VILLAGE', 'Aurelia'),
        place(2, 'Alumia', 'VILLAGE', 'Aurelia'),
        place(3, 'Hochburg', 'CITY', 'Aurelia'),
        place(4, 'Grotte', 'SITE', null),
        place(5, 'Eisenfels', 'CITY', 'Bergbund'),
        place(7, 'Hofstatt', 'HAMLET', 'Aurelia'),
    ]);

    assert.deepEqual(groups.map((group) => group.label),
        ['Aurelia · Städte', 'Aurelia · Dörfer', 'Aurelia · Weiler', 'Bergbund · Städte', 'Ohne Fraktion · Andere Orte']);
    assert.deepEqual(groups[1].places.map((entry) => entry.name), ['Alumia', 'Zwiebach']);
});

test('names the world only when places of several worlds are listed', () => {
    const worlds = new Map([[1, 'Aurelia'], [2, 'Nordmark']]);
    const groups = groupPlaces([place(1, 'A', 'CITY', null, 2), place(2, 'B', 'CITY', null, 1)], worlds);

    assert.deepEqual(groups.map((group) => group.label), ['Aurelia · Ohne Fraktion · Städte', 'Nordmark · Ohne Fraktion · Städte']);
});

test('battlemaps form one group after the factions and show the place they belong to', () => {
    const tavern = { ...place(6, 'Taverne', 'BATTLEMAP', 'Aurelia'), parentName: 'Hochburg' };
    const clearing = place(8, 'Lichtung', 'BATTLEMAP', null);
    const groups = groupPlaces([place(3, 'Hochburg', 'CITY', 'Aurelia'), tavern, place(4, 'Grotte', 'SITE', null), clearing]);

    assert.deepEqual(groups.map((group) => group.label), ['Aurelia · Städte', 'Ohne Fraktion · Andere Orte', 'Battlemaps']);
    assert.deepEqual(groups[2].places.map((entry) => entry.name), ['Lichtung', 'Taverne']);
    assert.equal(placeLabel(tavern), 'Taverne (Hochburg)');
    assert.equal(placeLabel(place(3, 'Hochburg', 'CITY', 'Aurelia')), 'Hochburg');
});

test('the preferred kind comes first', () => {
    const groups = groupPlaces([place(3, 'Hochburg', 'CITY', 'Aurelia'), place(6, 'Lichtung', 'BATTLEMAP', null)], new Map(), 'BATTLEMAP');

    assert.deepEqual(groups.map((group) => group.label), ['Battlemaps', 'Aurelia · Städte']);
});

test('the kind of a location: a site of type HAMLET is a hamlet', () => {
    assert.equal(placeKindOfLocation({ cityName: 'A' }), 'CITY');
    assert.equal(placeKindOfLocation({ villageName: 'B' }), 'VILLAGE');
    assert.equal(placeKindOfLocation({ siteName: 'C', siteType: 'HAMLET' }), 'HAMLET');
    assert.equal(placeKindOfLocation({ siteName: 'D', siteType: 'MINE' }), 'SITE');
    assert.equal(placeKindOfLocation({ battlemapName: 'E' }), 'BATTLEMAP');
});

test('a sub-place stands in the group of its city, right after it, with its path', () => {
    const city = place(1, 'Zeta', 'CITY', 'Aurelia');
    const mine = { ...place(2, 'Stollen', 'SITE', 'Aurelia'), parentId: 1, parentName: 'Zeta' };
    const crossroads = { ...place(3, 'Kreuzweg', 'SITE', 'Aurelia'), parentId: 2, parentName: 'Stollen' };
    const groups = groupPlaces([crossroads, place(4, 'Ahorn', 'CITY', 'Aurelia'), mine, city]);

    assert.deepEqual(groups.map((group) => group.label), ['Aurelia · Städte']);
    assert.deepEqual(groups[0].places.map(placeLabel), ['Ahorn', 'Zeta', 'Zeta › Stollen', 'Zeta › Stollen › Kreuzweg']);
    assert.equal(placeLabel(mine), 'Zeta › Stollen', 'without groupPlaces the direct parent');
});
