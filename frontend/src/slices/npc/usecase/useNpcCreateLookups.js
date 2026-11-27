import { useEffect, useState } from 'react';
import { getLocations } from '@/slices/world/framework/api/locationGateway.js';
import { getShops, getShopTypes } from '@/slices/shop/framework/api/shopGateway.js';
import {
    getGenders,
    getNpcClasses,
    getPresetEntries,
    getRaces,
    getShopCustomerRoles,
    getShopEmployeeRoles,
    getSymbols,
} from '../framework/api/npcLookupGateway.js';
import { PRESET_FIELDS } from '../adapter/presetFieldConfig.js';

const LIST_LOADERS = {
    races: getRaces,
    genders: getGenders,
    classes: getNpcClasses,
    locations: getLocations,
    shopTypes: getShopTypes,
    shops: getShops,
    employeeRoles: getShopEmployeeRoles,
    customerRoles: getShopCustomerRoles,
    symbols: getSymbols,
};

const EMPTY_LOOKUPS = {
    ...Object.fromEntries(Object.keys(LIST_LOADERS).map((key) => [key, []])),
    presetEntries: {},
};

const asList = (value) => (Array.isArray(value) ? value : []);

/** All select lists and preset tables of the NPC create form. */
export function useNpcCreateLookups() {
    const [lookups, setLookups] = useState(EMPTY_LOOKUPS);

    useEffect(() => {
        let active = true;

        Object.entries(LIST_LOADERS).forEach(([key, loader]) => {
            loader()
                .then((values) => {
                    if (active) setLookups((current) => ({ ...current, [key]: asList(values) }));
                })
                .catch((err) => console.error(`Fehler beim Laden von ${key}:`, err));
        });

        Object.entries(PRESET_FIELDS).forEach(([field, { resource }]) => {
            getPresetEntries(resource)
                .then((entries) => {
                    if (!active) return;
                    setLookups((current) => ({
                        ...current,
                        presetEntries: { ...current.presetEntries, [field]: asList(entries) },
                    }));
                })
                .catch((err) => console.error(`Fehler beim Laden von ${resource}:`, err));
        });

        return () => { active = false; };
    }, []);

    return lookups;
}
