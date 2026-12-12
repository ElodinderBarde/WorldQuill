import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { updateNpcWorkplace } from '@/slices/npc/framework/api/npcGateway.js';
import { getShopCustomerRoles, getShopEmployeeRoles } from '@/slices/npc/framework/api/npcLookupGateway.js';
import { SHOP_NPC_KIND } from './useShopDetail.js';
import { LEAVE_SHOP, toRoleOption, workplaceFor } from './shopNpcAssignment.js';
import { withPosition } from './shopPositions.js';

const NO_ROLES = [];
const ROLE_LOADERS = {
    [SHOP_NPC_KIND.EMPLOYEES]: getShopEmployeeRoles,
    [SHOP_NPC_KIND.CUSTOMERS]: getShopCustomerRoles,
};

/** Assigns found NPCs to the shop or removes them; onChanged loads the list again. */
export function useShopNpcAssignment(shopId, kind, onChanged) {
    const loadRoles = useCallback(() => ROLE_LOADERS[kind](), [kind]);
    const { data: roles, setData: setRoles } = useResource(loadRoles, NO_ROLES);
    const [message, setMessage] = useState('');

    const run = async (action) => {
        setMessage('');
        try {
            await action();
            await onChanged();
        } catch (err) {
            setMessage(err?.message ?? 'Fehler beim Speichern');
        }
    };

    return {
        roles: (roles ?? NO_ROLES).map(toRoleOption),
        /** Employee positions as loaded ({ id, position, global }), for the name check of a new own position. */
        positions: roles ?? NO_ROLES,
        /** An own position created on the page (OwnPositionQuickAdd) is selectable at once. */
        addPosition: (position) => setRoles((current) => withPosition(current, position)),
        message,
        assign: (npcId, roleId) => run(() => updateNpcWorkplace(npcId, workplaceFor(shopId, kind, roleId))),
        remove: (npcId) => run(() => updateNpcWorkplace(npcId, LEAVE_SHOP)),
    };
}
