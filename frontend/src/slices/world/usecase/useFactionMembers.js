import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import {
    addFactionMember, getFactionMembers, removeFactionMember, updateFactionMember,
} from '../framework/api/factionMemberGateway.js';

const NO_MEMBERS = [];

export const MEMBER_ROLE = { REPRESENTATIVE: 'REPRESENTATIVE', MEMBER: 'MEMBER' };

/**
 * Representatives and members of a faction. Every change reloads the list and calls onChanged
 * (the World tree shows the members too).
 */
export function useFactionMembers(factionId, onChanged) {
    const load = useCallback(() => getFactionMembers(factionId), [factionId]);
    const { data, reload } = useResource(load, NO_MEMBERS);
    const [message, setMessage] = useState(null);
    const members = Array.isArray(data) ? data : NO_MEMBERS;

    const run = async (change) => {
        try {
            await change();
            setMessage(null);
            reload();
            onChanged?.();
            return true;
        } catch (err) {
            setMessage(err.message);
            return false;
        }
    };

    return {
        members,
        message,
        add: (npcId, role) => run(() => addFactionMember(factionId, { npcId, role, title: null })),
        update: (member, fields) => run(() => updateFactionMember(member.id, { ...member, ...fields })),
        remove: (member) => run(() => removeFactionMember(member.id)),
    };
}
