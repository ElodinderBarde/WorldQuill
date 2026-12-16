export const EMPTY_NPC_FILTERS = {
    search: '',
    race: '',
    npcClass: '',
    subclass: '',
    clan: '',
    clanPosition: '',
    hasPicture: '',
    hasShop: '',
    symbol: '',
    locationId: '',
    fromGenerator: '',
    hasFamily: '',
    sort: '',
};

const BOOLEAN_FILTERS = ['hasPicture', 'hasShop', 'fromGenerator', 'hasFamily'];

/** Order of the list (backend NpcSortOrder); empty = oldest first. */
export const NPC_SORT_OPTIONS = [
    { value: 'NEWEST', label: 'Neueste zuerst' },
    { value: 'FAMILY', label: 'Nach Familie' },
];

/** Converts the select value of yes/no filters to a boolean; all other values stay text. */
export function parseNpcFilterValue(name, value) {
    if (!BOOLEAN_FILTERS.includes(name)) return value;
    if (value === 'true') return true;
    if (value === 'false') return false;
    return '';
}
