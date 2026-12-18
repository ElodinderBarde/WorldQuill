import { test } from 'node:test';
import assert from 'node:assert/strict';

import { NODE_TYPE, WITHOUT_PLACE, entryMoveTarget, nodeTypeLabel, toTreeViewModel } from './worldTreeConverter.js';
import { HAMLET, newEntryOptions, newEntryTitle, worldTreeMenuItems } from './worldTreeMenu.js';
import { settlementOptions } from './noteTargetCascade.js';

const FACTION = { type: NODE_TYPE.FACTION, id: 9, name: 'Valmor' };
const group = (name, childType, children, extra = {}) => ({ type: NODE_TYPE.GROUP, name, childType, children, ...extra });
const entity = (type, id, name, extra = {}) => ({ type, id, name, children: [], ...extra });

/** Campaign with a faction (city, hamlet, mine), "Ohne Fraktion" (village) and the group "Battlemaps". */
const tree = () => toTreeViewModel(entity(NODE_TYPE.CAMPAIGN, 1, 'Welt', {
    children: [
        group('Ortschaften', NODE_TYPE.FACTION, [
            { ...FACTION, children: [
                group('Städte', NODE_TYPE.CITY, [entity(NODE_TYPE.CITY, 4, 'Zeta', {
                    children: [group('Battlemaps', NODE_TYPE.BATTLEMAP, [entity(NODE_TYPE.BATTLEMAP, 70, 'Taverne')])],
                })]),
                group('Weiler', NODE_TYPE.SITE, [entity(NODE_TYPE.SITE, 26, 'Hofstatt', { siteType: 'HAMLET', subtype: 'Weiler' })],
                    { siteType: 'HAMLET' }),
                group('Anderes', NODE_TYPE.SITE, [entity(NODE_TYPE.SITE, 27, 'Stollen', { siteType: 'MINE', subtype: 'Mine' })]),
            ] },
            group('Ohne Fraktion', NODE_TYPE.CITY, [
                group('Dörfer', NODE_TYPE.VILLAGE, [entity(NODE_TYPE.VILLAGE, 20, 'Alpha')], { subtype: WITHOUT_PLACE }),
            ], { subtype: WITHOUT_PLACE }),
        ]),
        group('Battlemaps', NODE_TYPE.BATTLEMAP, [
            entity(NODE_TYPE.BATTLEMAP, 71, 'Lichtung'), entity(NODE_TYPE.BATTLEMAP, 70, 'Taverne', { subtype: 'Zeta' }),
        ], { subtype: WITHOUT_PLACE }),
    ],
}));

const ortschaften = (root) => root.children[0];
const battlemapGroup = (root) => root.children[1];

test('a faction offers city, village, hamlet and other place, but no battlemap', () => {
    const options = newEntryOptions(FACTION);

    assert.deepEqual(options.map((option) => [option.type, option.kind ?? null]), [
        [NODE_TYPE.CITY, null], [NODE_TYPE.VILLAGE, null], [NODE_TYPE.SITE, HAMLET], [NODE_TYPE.SITE, null],
    ]);
    assert.deepEqual(options[2].parent, { type: NODE_TYPE.FACTION, id: FACTION.id });
    assert.equal(newEntryTitle(NODE_TYPE.SITE, HAMLET), 'Neuer Weiler');
    assert.equal(newEntryTitle(NODE_TYPE.SITE), 'Neuer anderer Ort');
});

test('the group "Weiler" of a faction creates hamlets of the faction', () => {
    const hamlets = ortschaften(tree()).children[0].children[1];

    assert.deepEqual(newEntryOptions(hamlets), [{ type: NODE_TYPE.SITE, parent: { type: NODE_TYPE.FACTION, id: 9 }, kind: HAMLET }]);
});

test('"Ohne Fraktion" offers places without faction, no battlemap; the group "Battlemaps" offers battlemaps', () => {
    const root = tree();
    const withoutFaction = ortschaften(root).children[1];

    assert.deepEqual(newEntryOptions(withoutFaction).map((option) => option.kind ?? option.type),
        [NODE_TYPE.CITY, NODE_TYPE.VILLAGE, HAMLET, NODE_TYPE.SITE]);
    assert.deepEqual(newEntryOptions(battlemapGroup(root)), [{ type: NODE_TYPE.BATTLEMAP, parent: null }]);
    const labels = worldTreeMenuItems([battlemapGroup(root)], {}).map((item) => item.label);
    assert.ok(labels.includes('Neue Battlemap (ohne Ortschaft)'));
});

test('a battlemap dropped on the group "Battlemaps" loses its place', () => {
    assert.deepEqual(entryMoveTarget([{ type: NODE_TYPE.BATTLEMAP, id: 70 }], battlemapGroup(tree())),
        { parentType: NODE_TYPE.CAMPAIGN, parentId: 1 });
});

test('a site shows its type as kind', () => {
    assert.equal(nodeTypeLabel({ type: NODE_TYPE.SITE, siteType: 'HAMLET' }), 'Weiler');
    assert.equal(nodeTypeLabel({ type: NODE_TYPE.SITE, siteType: 'CROSSROADS' }), 'Wegkreuzung');
    assert.equal(nodeTypeLabel({ type: NODE_TYPE.SITE }), 'Anderer Ort');
    assert.equal(nodeTypeLabel({ type: NODE_TYPE.CITY }), 'Stadt');
});

test('"Notiz hinzufügen" lists the places by faction and kind, every battlemap once in "Battlemaps"', () => {
    const options = settlementOptions([tree()]);

    assert.deepEqual(options.map((option) => [option.group, option.label]), [
        ['Valmor · Städte', 'Zeta'],
        ['Valmor · Weiler', 'Hofstatt'],
        ['Valmor · Anderes', 'Stollen'],
        ['Ohne Fraktion · Dörfer', 'Alpha'],
        ['Battlemaps', 'Lichtung'],
        ['Battlemaps', 'Taverne'],
    ]);
});
