import { toGroupedLocationOptions } from '../adapter/locationConverter.js';
import { optionGroups } from '@/core/ui/filter/optionGroups.js';

/**
 * Options of a place select, grouped by faction and kind (cities, villages, places, battlemaps) like the place list of
 * "Shop erstellen". locations: LocationDTO list; the caller renders the select and its empty option.
 */
export default function LocationOptions({ locations }) {
    return optionGroups(toGroupedLocationOptions(locations)).map(({ group, items }) => (
        <optgroup key={group} label={group}>
            {items.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </optgroup>
    ));
}
