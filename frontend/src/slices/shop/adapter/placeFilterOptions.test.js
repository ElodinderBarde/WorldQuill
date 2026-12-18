import { test } from 'node:test';
import assert from 'node:assert/strict';

import { placeFilterOptions, placeKindLabel, toWorldNames, withPlaceNames } from './placeFilterOptions.js';
import { shopPlaceName, toPlaceNames } from './shopConverter.js';
import { NO_VALUE } from '../usecase/placeFilter.js';

const place = (id, name, kind, factionName, worldId) => ({ id, name, kind, factionName, worldId });

const PLACES = [
    place(1, 'Hochburg', 'CITY', 'Aurelia', 10),
    place(2, 'Alumia', 'VILLAGE', 'Aurelia', 10),
    place(3, 'Grotte', 'SITE', null, 10),
    place(4, 'Eisenfels', 'CITY', 'Bergbund', 20),
    place(5, 'Schlachtfeld', 'BATTLEMAP', 'Bergbund', 20),
    place(6, 'Turm', 'TOWER', null, null),
    place(7, 'Hofstatt', 'HAMLET', 'Aurelia', 10),
];
const WORLD_NAMES = toWorldNames([{ id: 10, name: 'Nordmark' }, { id: 20, name: 'Aurelion' }]);
const NO_FILTER = { worldId: '', factionName: '', kind: '', placeId: '' };

const labels = (options) => options.map((option) => option.label);

test('without choice every dropdown offers all values; "Ohne ..." comes last', () => {
    const options = placeFilterOptions(PLACES, NO_FILTER, WORLD_NAMES);

    assert.deepEqual(options.worldId, [
        { value: '20', label: 'Aurelion' }, { value: '10', label: 'Nordmark' }, { value: NO_VALUE, label: 'Ohne Welt' },
    ]);
    assert.deepEqual(labels(options.factionName), ['Aurelia', 'Bergbund', 'Ohne Fraktion']);
    assert.deepEqual(labels(options.kind), ['Stadt', 'Dorf', 'Weiler', 'Anderer Ort', 'Battlemap', 'TOWER']);
    assert.deepEqual(labels(options.placeId), ['Eisenfels', 'Hochburg', 'Alumia', 'Hofstatt', 'Grotte', 'Schlachtfeld', 'Turm']);
    assert.deepEqual(options.placeId.map((option) => option.group),
        ['Städte', 'Städte', 'Dörfer', 'Weiler', 'Andere Orte', 'Battlemaps', 'TOWER']);
});

test('each dropdown offers only what the choices before it leave', () => {
    const options = placeFilterOptions(PLACES, { ...NO_FILTER, worldId: '10', factionName: 'Aurelia' }, WORLD_NAMES);

    assert.equal(options.worldId.length, 3);
    assert.deepEqual(labels(options.factionName), ['Aurelia', 'Ohne Fraktion']);
    assert.deepEqual(options.kind, [{ value: 'CITY', label: 'Stadt' }, { value: 'VILLAGE', label: 'Dorf' }, { value: 'HAMLET', label: 'Weiler' }]);
    assert.deepEqual(options.placeId, [
        { value: '1', label: 'Hochburg', group: 'Städte' }, { value: '2', label: 'Alumia', group: 'Dörfer' },
        { value: '7', label: 'Hofstatt', group: 'Weiler' },
    ]);
});

test('a later choice does not narrow the dropdowns before it', () => {
    const options = placeFilterOptions(PLACES, { ...NO_FILTER, kind: 'CITY' }, WORLD_NAMES);

    assert.equal(options.factionName.length, 3);
    assert.deepEqual(labels(options.placeId), ['Eisenfels', 'Hochburg']);
});

test('kind labels: known kinds in German, an unknown kind as raw value', () => {
    assert.equal(placeKindLabel('SITE'), 'Anderer Ort');
    assert.equal(placeKindLabel('BATTLEMAP'), 'Battlemap');
    assert.equal(placeKindLabel('HAMLET'), 'Weiler');
    assert.equal(placeKindLabel('HARBOUR'), 'HARBOUR');
});

test('a place without name gets a name; the shop shows the name of its place of any kind', () => {
    const named = withPlaceNames([place(7, null, 'SITE', null, 10)]);
    assert.equal(named[0].name, 'Ort ohne Namen');

    const placeNames = toPlaceNames(PLACES);
    assert.equal(shopPlaceName({ locationId: 2, cityName: null }, placeNames), 'Alumia');
    assert.equal(shopPlaceName({ locationId: 99, cityName: 'Altstadt' }, placeNames), 'Altstadt');
    assert.equal(shopPlaceName({ locationId: null, cityName: null }, placeNames), null);
});
