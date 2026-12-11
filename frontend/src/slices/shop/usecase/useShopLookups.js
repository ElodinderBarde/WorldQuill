import { useEffect, useState } from 'react';
import { getMapPlaces, getMapWorlds } from '@/slices/maps/framework/api/mapGateway.js';
import { getShopTypes } from '../framework/api/shopGateway.js';
import { withPlaceNames } from '../adapter/placeFilterOptions.js';

const asList = (value) => (Array.isArray(value) ? value : []);
const ALL_WORLDS = null;

/**
 * Worlds, places and shop types for filter and create form.
 * The places come from /api/maps/places (all kinds: city, village, site, ...): their id is the location id,
 * which a shop references.
 */
export function useShopLookups() {
    const [worlds, setWorlds] = useState([]);
    const [places, setPlaces] = useState([]);
    const [shopTypes, setShopTypes] = useState([]);

    useEffect(() => {
        getMapWorlds().then((values) => setWorlds(asList(values))).catch(console.error);
        getMapPlaces(ALL_WORLDS).then((values) => setPlaces(withPlaceNames(asList(values)))).catch(console.error);
        getShopTypes().then((values) => setShopTypes(asList(values))).catch(console.error);
    }, []);

    return { worlds, places, shopTypes };
}
