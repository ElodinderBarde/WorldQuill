import { useEffect, useState } from 'react';
import { getCities, getShopTypes } from '../framework/api/shopGateway.js';

const asList = (value) => (Array.isArray(value) ? value : []);

/** Cities (/api/City) and shop types (/api/ShopType) for filter and create form. */
export function useShopLookups() {
    const [cities, setCities] = useState([]);
    const [shopTypes, setShopTypes] = useState([]);

    useEffect(() => {
        getCities().then((values) => setCities(asList(values))).catch(console.error);
        getShopTypes().then((values) => setShopTypes(asList(values))).catch(console.error);
    }, []);

    return { cities, shopTypes };
}
