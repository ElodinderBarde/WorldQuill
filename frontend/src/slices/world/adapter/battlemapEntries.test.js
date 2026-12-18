import { test } from 'node:test';
import assert from 'node:assert/strict';

import { NODE_TYPE, entryMoveTarget, toTreeViewModel } from './worldTreeConverter.js';
import { newEntryOptions } from './worldTreeMenu.js';
import { locationOfSettlement, toLocationDisplayName } from './locationConverter.js';
import { toLocationGroups } from '../usecase/locationGroups.js';

const CITY = { type: NODE_TYPE.CITY, id: 4 };
const FACTION = { type: NODE_TYPE.FACTION, id: 9 };
const BATTLEMAP = { type: NODE_TYPE.BATTLEMAP, id: 6 };

test('a city offers a new battlemap that belongs to it', () => {
    const options = newEntryOptions({ ...CITY, name: 'Hafenstadt' });

    assert.deepEqual(options.find((option) => option.type === NODE_TYPE.BATTLEMAP)?.parent, CITY);
});

test('a battlemap offers shops, clans and quests, but no battlemap', () => {
    const types = newEntryOptions({ ...BATTLEMAP, name: 'Taverne' }).map((option) => option.type);

    assert.deepEqual(types, [NODE_TYPE.SHOP, NODE_TYPE.CLAN, NODE_TYPE.QUEST]);
});

test('the group "Battlemaps" of a city creates battlemaps of that city', () => {
    const tree = toTreeViewModel({
        ...CITY, name: 'Hafenstadt', children: [
            { type: NODE_TYPE.GROUP, name: 'Battlemaps', childType: NODE_TYPE.BATTLEMAP, children: [{ ...BATTLEMAP, name: 'Taverne' }] },
        ],
    });

    const group = tree.children[0];
    assert.deepEqual(newEntryOptions(group), [{ type: NODE_TYPE.BATTLEMAP, parent: CITY }]);
    assert.deepEqual(entryMoveTarget([{ ...BATTLEMAP, id: 7 }], group), { parentType: NODE_TYPE.CITY, parentId: CITY.id });
});

test('a battlemap moves into a place or a faction, not into another battlemap', () => {
    assert.deepEqual(entryMoveTarget([BATTLEMAP], CITY), { parentType: NODE_TYPE.CITY, parentId: CITY.id });
    assert.deepEqual(entryMoveTarget([BATTLEMAP], FACTION), { parentType: NODE_TYPE.FACTION, parentId: FACTION.id });
    assert.equal(entryMoveTarget([BATTLEMAP], { type: NODE_TYPE.BATTLEMAP, id: 8 }), null);
    assert.equal(entryMoveTarget([CITY], BATTLEMAP), null);
    assert.deepEqual(entryMoveTarget([{ type: NODE_TYPE.SHOP, id: 3 }], BATTLEMAP), { parentType: NODE_TYPE.BATTLEMAP, parentId: BATTLEMAP.id });
});

test('a battlemap location shows the prefix and its place', () => {
    const tavern = { locationId: 41, battlemapId: 6, battlemapName: 'Taverne', parentName: 'Hafenstadt' };

    assert.equal(toLocationDisplayName(tavern), 'Battlemap · Taverne (Hafenstadt)');
    assert.equal(toLocationDisplayName({ battlemapName: 'Lichtung' }), 'Battlemap · Lichtung');
    assert.equal(locationOfSettlement([{ locationId: 40, cityId: 6 }, tavern], BATTLEMAP), tavern);
});

test('the location selection lists all battlemaps in their own group after the factions', () => {
    const groups = toLocationGroups([
        { locationId: 42, battlemapName: 'Wegkreuzung', factionId: 9, factionName: 'Valmor' },
        { locationId: 40, cityName: 'Hafenstadt', factionId: null },
        { locationId: 43, siteName: 'Hofstatt', siteType: 'HAMLET', factionId: 9, factionName: 'Valmor' },
        { locationId: 41, battlemapName: 'Taverne', factionId: null },
    ]);

    assert.deepEqual(groups.map((group) => group.label), ['Valmor', 'Ohne Fraktion', 'Battlemaps']);
    assert.deepEqual(groups[0].kinds.map((kind) => kind.label), ['Weiler']);
    assert.deepEqual(groups[1].kinds.map((kind) => kind.label), ['Städte']);
    assert.deepEqual(groups[2].kinds[0].locations.map((location) => location.locationId), [41, 42]);
});
