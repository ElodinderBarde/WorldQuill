import { groupPlaces, placeLabel } from '@/slices/maps/adapter/placeGroups.js';
import { toGroupablePlace } from '../adapter/locationConverter.js';

/**
 * Options of a place select, grouped by faction and kind (cities, villages, places, battlemaps) like the place list of
 * "Shop erstellen". locations: LocationDTO list; the caller renders the select and its empty option.
 */
export default function LocationOptions({ locations }) {
    return groupPlaces((locations ?? []).map(toGroupablePlace)).map((group) => (
        <optgroup key={group.label} label={group.label}>
            {group.places.map((place) => <option key={place.id} value={place.id}>{placeLabel(place)}</option>)}
        </optgroup>
    ));
}
