// Rows of the shop table (shops page): counts per shop, order, checked shops for the bulk delete. Pure functions.
// Entries are shop view models and dwellings (householdEntries.js); only shops have counts and can be deleted.

import { SHOP_GROUPS, shopGroupOf } from './shopTypeGroups.js';

export const SHOP_SORT = Object.freeze({
    GROUP: '',
    NAME: 'name',
    PLACE: 'place',
    EMPLOYEES: 'employees',
    CUSTOMERS: 'customers',
    ITEMS: 'items',
});

/** Options of the field "Sortierung"; the empty value (group and name) is the empty label of the field. */
export const SHOP_SORT_OPTIONS = Object.freeze([
    { value: SHOP_SORT.NAME, label: 'Name' },
    { value: SHOP_SORT.PLACE, label: 'Ortschaft' },
    { value: SHOP_SORT.EMPLOYEES, label: 'Mitarbeiter (meiste zuerst)' },
    { value: SHOP_SORT.CUSTOMERS, label: 'Kunden (meiste zuerst)' },
    { value: SHOP_SORT.ITEMS, label: 'Items (meiste zuerst)' },
]);

const GROUP_ORDER = new Map(SHOP_GROUPS.map((group, index) => [group.key, index]));
/** Entries without counts (dwellings, counts not loaded) come after every shop with counts. */
const NO_COUNT = -1;

/** Counts of a shop entry: countsById from toShopCountsById; null for shops without loaded counts. Dwellings stay as they are. */
export function withCounts(entries, countsById) {
    return entries.map((entry) => (entry.household ? entry : { ...entry, counts: countsById.get(entry.id) ?? null }));
}

const byName = (left, right) => String(left.name ?? '').localeCompare(String(right.name ?? ''), 'de');
const byGroup = (left, right) => GROUP_ORDER.get(shopGroupOf(left.shopTypeName)) - GROUP_ORDER.get(shopGroupOf(right.shopTypeName));
const countOf = (entry, key) => entry.counts?.[key] ?? NO_COUNT;
const byCountDescending = (key) => (left, right) => countOf(right, key) - countOf(left, key);

/**
 * Entries in the chosen order, a copy. Default: by shop group, alphabetical inside a group.
 * placeName: (entry) => name of its place or null (order by place; entries without place last).
 */
export function sortShopEntries(entries, sort, placeName = () => null) {
    const byPlace = (left, right) => {
        const leftName = placeName(left);
        const rightName = placeName(right);
        if (!leftName || !rightName) return Number(!leftName) - Number(!rightName);
        return leftName.localeCompare(rightName, 'de');
    };
    const primary = {
        [SHOP_SORT.NAME]: () => 0,
        [SHOP_SORT.PLACE]: byPlace,
        [SHOP_SORT.EMPLOYEES]: byCountDescending('employees'),
        [SHOP_SORT.CUSTOMERS]: byCountDescending('customers'),
        [SHOP_SORT.ITEMS]: byCountDescending('itemQuantity'),
    }[sort] ?? byGroup;
    return [...entries].sort((left, right) => primary(left, right) || byName(left, right));
}

/** Ids of the entries that can be deleted (shops, not dwellings). */
export const deletableShopIds = (entries) => entries.filter((entry) => !entry.household).map((entry) => entry.id);

/** The set with the shop id added, or removed when it was in it. */
export function toggledShopId(checked, shopId) {
    const next = new Set(checked);
    if (next.has(shopId)) next.delete(shopId); else next.add(shopId);
    return next;
}

/** True when every shop of the entries is checked (and there is at least one). */
export function allShopsChecked(checked, entries) {
    const ids = deletableShopIds(entries);
    return ids.length > 0 && ids.every((id) => checked.has(id));
}

/** All shops of the entries checked, or none when all of them were checked already. */
export function toggledAllShops(checked, entries) {
    return allShopsChecked(checked, entries) ? new Set() : new Set(deletableShopIds(entries));
}
