// Dwellings as entries of the shops page (group "Wohnen"). Pure functions.

import { SHOP_GROUP } from './shopTypeGroups.js';

export const HOUSEHOLD_TYPE_NAME = 'Wohnhaus';
const HOUSEHOLD_ID_PREFIX = 'h';

/** A dwelling in the form of a shop entry: id "h<markerId>", the label as name, the residents. */
export function toHouseholdEntry(household) {
    return {
        id: `${HOUSEHOLD_ID_PREFIX}${household.markerId}`,
        household: true,
        name: household.label || HOUSEHOLD_TYPE_NAME,
        shopTypeName: HOUSEHOLD_TYPE_NAME,
        locationId: household.locationId,
        residents: household.residents ?? [],
    };
}

/**
 * Dwellings that the filters allow: only without shop type filter, with group "" or "wohnen", at an allowed place.
 * allowedIds: Set of place ids as strings, or null without place filter.
 */
export function visibleHouseholds(households, filters, allowedIds) {
    if (filters.typeId) return [];
    if (filters.groupId && filters.groupId !== SHOP_GROUP.HOUSING) return [];
    return households.filter((household) => !allowedIds
        || (household.locationId != null && allowedIds.has(String(household.locationId))));
}
