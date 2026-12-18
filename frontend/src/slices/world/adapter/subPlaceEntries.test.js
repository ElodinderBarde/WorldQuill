import { test } from 'node:test';
import assert from 'node:assert/strict';

import { NODE_TYPE, SUB_PLACE, canHoldSubPlaces, entryMoveTarget, subPlaceLevel, toTreeViewModel } from './worldTreeConverter.js';
import { NEW_SUB_PLACE, SUB_PLACE_TYPE_OPTIONS, newEntryOptions, newEntryTitle } from './worldTreeMenu.js';
import { settlementOptions } from './noteTargetCascade.js';
import { locationLabelOf, toLocationGroups } from '../usecase/locationGroups.js';

const CITY = { type: NODE_TYPE.CITY, id: 4 };
const FACTION = { type: NODE_TYPE.FACTION, id: 9 };
const MINE = { type: NODE_TYPE.SITE, id: 7, siteType: 'MINE' };
const RUIN = { type: NODE_TYPE.SITE, id: 8, siteType: null };

/** Faction > "Städte" > city > "Unterortschaften" > mine > "Unterortschaften" > crossroads. */
function tree() {
    const crossroads = { type: NODE_TYPE.SITE, id: 11, name: 'Kreuzweg', siteType: 'CROSSROADS', children: [] };
    const mine = {
        ...MINE, name: 'Stollen', children: [
            { type: NODE_TYPE.GROUP, name: 'Unterortschaften', childType: NODE_TYPE.SITE, subtype: SUB_PLACE, children: [crossroads] },
        ],
    };
    return toTreeViewModel({
        ...FACTION, name: 'Bund', children: [
            {
                type: NODE_TYPE.GROUP, name: 'Städte', childType: NODE_TYPE.CITY, children: [{
                    ...CITY, name: 'Zeta', children: [
                        { type: NODE_TYPE.GROUP, name: 'Unterortschaften', childType: NODE_TYPE.SITE, subtype: SUB_PLACE, children: [mine] },
                    ],
                }],
            },
            { type: NODE_TYPE.GROUP, name: 'Dörfer', childType: NODE_TYPE.VILLAGE, children: [{ type: NODE_TYPE.VILLAGE, id: 5, name: 'Alpha', children: [] }] },
        ],
    });
}

const find = (node, predicate) => (predicate(node) ? node : (node.children ?? []).map((child) => find(child, predicate)).find(Boolean));

test('a city and a first-level sub-place offer "Neue Unterortschaft", the second level does not', () => {
    const root = tree();
    const city = find(root, (node) => node.type === NODE_TYPE.CITY);
    const mine = find(root, (node) => node.id === MINE.id);
    const crossroads = find(root, (node) => node.id === 11);

    assert.deepEqual([subPlaceLevel(city), subPlaceLevel(mine), subPlaceLevel(crossroads)], [0, 1, 2]);
    assert.deepEqual(newEntryOptions(city).find((option) => option.kind === NEW_SUB_PLACE), { type: NODE_TYPE.SITE, parent: CITY, kind: NEW_SUB_PLACE });
    assert.equal(canHoldSubPlaces(mine), true);
    assert.equal(canHoldSubPlaces(crossroads), false);
    assert.equal(newEntryOptions(crossroads).some((option) => option.kind === NEW_SUB_PLACE), false);
    assert.equal(canHoldSubPlaces({ ...MINE, key: 'SITE:7' }), false, 'an independent hamlet holds no sub-places');
    assert.equal(newEntryTitle(NODE_TYPE.SITE, NEW_SUB_PLACE), 'Neue Unterortschaft');
    assert.deepEqual(SUB_PLACE_TYPE_OPTIONS.map((option) => option.label), ['Weiler', 'Einsiedelei', 'Mine', 'Wegkreuzung']);
});

test('the group "Unterortschaften" creates sub-places of its place', () => {
    const group = find(tree(), (node) => node.type === NODE_TYPE.GROUP && node.subtype === SUB_PLACE);

    assert.deepEqual(newEntryOptions(group), [{ type: NODE_TYPE.SITE, parent: CITY, kind: NEW_SUB_PLACE }]);
    assert.deepEqual(entryMoveTarget([MINE], group), { parentType: NODE_TYPE.CITY, parentId: CITY.id });
});

test('only a site with a site type becomes a sub-place by drag and drop', () => {
    assert.deepEqual(entryMoveTarget([MINE], CITY), { parentType: NODE_TYPE.CITY, parentId: CITY.id });
    assert.equal(entryMoveTarget([RUIN], CITY), null);
    assert.equal(entryMoveTarget([MINE], RUIN), null);
    assert.deepEqual(entryMoveTarget([MINE], FACTION), { parentType: NODE_TYPE.FACTION, parentId: FACTION.id });
    assert.equal(entryMoveTarget([CITY], { type: NODE_TYPE.VILLAGE, id: 5 }), null, 'cities stay independent');
});

test('"Notiz hinzufügen" lists a sub-place in the group of its city with its path', () => {
    const options = settlementOptions([tree()]);

    assert.deepEqual(options.map((option) => [option.group, option.label]), [
        ['Bund · Städte', 'Zeta'],
        ['Bund · Städte', 'Zeta › Stollen'],
        ['Bund · Städte', 'Zeta › Stollen › Kreuzweg'],
        ['Bund · Dörfer', 'Alpha'],
    ]);
});

test('the location selection shows a sub-place under its city with its path', () => {
    const groups = toLocationGroups([
        { locationId: 1, cityName: 'Zeta', factionId: 2, factionName: 'Bund' },
        { locationId: 3, siteName: 'Stollen', siteType: 'MINE', parentLocationId: 1, factionId: 2, factionName: 'Bund' },
        { locationId: 4, siteName: 'Hofstatt', siteType: 'HAMLET', factionId: 2, factionName: 'Bund' },
    ]);

    assert.deepEqual(groups[0].kinds.map((kind) => [kind.label, kind.locations.map(locationLabelOf)]), [
        ['Städte', ['Zeta', 'Zeta › Stollen']],
        ['Weiler', ['Hofstatt']],
    ]);
});
