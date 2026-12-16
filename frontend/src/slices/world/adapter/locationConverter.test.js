import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toGroupablePlace, toGroupedLocationOptions } from './locationConverter.js';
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

test('filter options carry the group, so that the FilterPanel shows the same groups', () => {
    const options = toGroupedLocationOptions([
        location({ locationId: 7, villageName: 'Moorbach' }),
        location({ locationId: 8, cityName: 'Roach' }),
    ]);
    assert.deepEqual(options, [
        { value: 8, label: 'Roach', group: 'Ohne Fraktion · Städte' },
        { value: 7, label: 'Moorbach', group: 'Ohne Fraktion · Dörfer' },
    ]);
});
