import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toGroupablePlace } from './locationConverter.js';
import { groupPlaces, placeLabel } from '../../maps/adapter/placeGroups.js';

const location = (fields) => ({ locationId: 1, factionName: null, ...fields });

test('places are grouped by faction and kind like the list of "Shop erstellen"', () => {
    const places = [
        location({ locationId: 1, villageName: 'Moorbach', factionName: 'Valmor' }),
        location({ locationId: 2, cityName: 'Xiata', factionName: 'Valmor' }),
        location({ locationId: 3, cityName: 'Roach' }),
        location({ locationId: 4, battlemapName: 'Taverne', parentName: 'Roach' }),
    ].map(toGroupablePlace);
    const groups = groupPlaces(places);
    assert.deepEqual(groups.map((group) => group.label),
        ['Valmor · Städte', 'Valmor · Dörfer', 'Ohne Fraktion · Städte', 'Ohne Fraktion · Battlemaps']);
    assert.equal(placeLabel(groups[3].places[0]), 'Taverne (Roach)');
});
