// Link to the NPC create page with a prefilled workplace (from the shop page). Pure functions.
import { ROLE } from './npcCreateForm.js';

const CREATE_PATH = '/npc/create';
const PARAM = { LOCATION: 'locationId', SHOP_TYPE: 'shopTypeId', SHOP: 'shopId', ROLE: 'role' };

/** role: ROLE.EMPLOYEE or ROLE.CUSTOMER. */
export function createNpcPath({ locationId, shopTypeId, shopId, role }) {
    const query = new URLSearchParams({
        [PARAM.LOCATION]: String(locationId),
        [PARAM.SHOP_TYPE]: String(shopTypeId),
        [PARAM.SHOP]: String(shopId),
        [PARAM.ROLE]: role,
    });
    return `${CREATE_PATH}?${query}`;
}

const idOf = (searchParams, name) => {
    const id = Number.parseInt(searchParams.get(name) ?? '', 10);
    return Number.isNaN(id) ? null : id;
};

/** Form fields for the query of createNpcPath; null without a complete shop in the query. */
export function prefillFromQuery(searchParams) {
    const locationId = idOf(searchParams, PARAM.LOCATION);
    const shopTypeId = idOf(searchParams, PARAM.SHOP_TYPE);
    const shopId = idOf(searchParams, PARAM.SHOP);
    const role = searchParams.get(PARAM.ROLE);
    if (locationId == null || shopTypeId == null || shopId == null || !Object.values(ROLE).includes(role)) return null;
    return {
        location: String(locationId), locationId,
        shopType: String(shopTypeId), shopTypeId,
        shop: String(shopId), shopId,
        customerOrEmployee: role,
    };
}
