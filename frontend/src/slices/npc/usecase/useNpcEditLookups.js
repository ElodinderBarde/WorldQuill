import { useEffect, useState } from 'react';
import { getLocations } from '@/slices/world/framework/api/locationGateway.js';
import { getShops } from '@/slices/shop/framework/api/shopGateway.js';
import { getClans } from '@/slices/clan/framework/api/clanGateway.js';
import { getClanPositionNames } from '../framework/api/npcGateway.js';
import {
    getArmorClasses, getGenders, getLevels, getNpcClasses, getRaces, getShopCustomerRoles, getShopEmployeeRoles, getSymbols,
} from '../framework/api/npcLookupGateway.js';

const LIST_LOADERS = {
    genders: getGenders,
    races: getRaces,
    levels: getLevels,
    classes: getNpcClasses,
    armor: getArmorClasses,
    symbols: getSymbols,
    clans: getClans,
    clanPositions: getClanPositionNames,
    locations: getLocations,
    shops: getShops,
    employeeRoles: getShopEmployeeRoles,
    customerRoles: getShopCustomerRoles,
};

const EMPTY_LISTS = Object.fromEntries(Object.keys(LIST_LOADERS).map((key) => [key, []]));

/** Fixed lists of the NPC page (choices for race, level, clan, place, shop, roles, ...). */
export function useNpcEditLookups() {
    const [lists, setLists] = useState(EMPTY_LISTS);

    useEffect(() => {
        let active = true;
        Object.entries(LIST_LOADERS).forEach(([key, loader]) => {
            loader()
                .then((values) => { if (active) setLists((current) => ({ ...current, [key]: Array.isArray(values) ? values : [] })); })
                .catch((error) => console.error(`Fehler beim Laden von ${key}:`, error));
        });
        return () => { active = false; };
    }, []);

    return lists;
}
