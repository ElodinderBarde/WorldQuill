import { useEffect, useState } from 'react';
import { getLocationCities } from '@/slices/world/framework/api/locationGateway.js';
import { getShopTypes } from '../framework/api/shopGateway.js';

const asList = (value) => (Array.isArray(value) ? value : []);

/**
 * Cities and shop types for filter and create form.
 * The cities come from /api/locations/cities: their id is the location id, which a shop references.
 */
export function useShopLookups() {
    const [cities, setCities] = useState([]);
    const [shopTypes, setShopTypes] = useState([]);

    useEffect(() => {
        getLocationCities().then((values) => setCities(asList(values))).catch(console.error);
        getShopTypes().then((values) => setShopTypes(asList(values))).catch(console.error);
    }, []);

    return { cities, shopTypes };
}
