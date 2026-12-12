// Assignment of NPCs to a shop as employee or customer. Pure functions.
import { ROLE } from '@/slices/npc/usecase/npcCreateForm.js';
import { SHOP_NPC_KIND } from './useShopDetail.js';
import { positionLabel } from './shopPositions.js';

/** Body of PUT /api/npcs/{id}/workplace for a role of the given kind. */
export function workplaceFor(shopId, kind, roleId) {
    const shop = Number(shopId);
    const role = Number(roleId);
    return kind === SHOP_NPC_KIND.EMPLOYEES
        ? { shopId: shop, employeeRoleId: role, customerRoleId: null }
        : { shopId: shop, employeeRoleId: null, customerRoleId: role };
}

/** Removes the NPC from its shop; the place where it lives stays. */
export const LEAVE_SHOP = { shopId: null, employeeRoleId: null, customerRoleId: null };

/** Role on the NPC create page for the kind of list. */
export const createRoleFor = (kind) => (kind === SHOP_NPC_KIND.EMPLOYEES ? ROLE.EMPLOYEE : ROLE.CUSTOMER);

/** Role entries of the lookup tables: { id, position, global? }; own positions end with "(eigene)". */
export const toRoleOption = (role) => ({ id: role.shop_employee_ID ?? role.shop_customer_ID ?? role.id, label: positionLabel(role) });
