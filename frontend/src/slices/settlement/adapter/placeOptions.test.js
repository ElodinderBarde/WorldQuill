import { test } from 'node:test';
import assert from 'node:assert/strict';

import { toPlaceGroups } from './placeOptions.js';

const options = {
    worlds: [{ value: '1', label: 'Nordmark', id: 1 }],
    factions: [{ value: '5', label: 'Aurelia', worldId: 1 }],
    places: [
        { value: '10', label: 'Hochburg', worldId: 1, factionId: 5, kind: 'CITY' },
        { value: '11', label: 'Hofstatt', worldId: 1, factionId: 5, kind: 'HAMLET' },
        { value: '12', label: 'Moorbach', worldId: 1, factionId: null, kind: 'VILLAGE' },
        { value: '13', label: 'Taverne', worldId: 1, factionId: 5, kind: 'BATTLEMAP' },
    ],
};

test('the places of the test run are grouped by faction and kind; battlemaps last', () => {
    const groups = toPlaceGroups(options);

    assert.deepEqual(groups.map((group) => group.label),
        ['Aurelia · Städte', 'Aurelia · Weiler', 'Ohne Fraktion · Dörfer', 'Battlemaps']);
    assert.deepEqual(groups[1].places, [{ value: '11', label: 'Hofstatt' }]);
});
