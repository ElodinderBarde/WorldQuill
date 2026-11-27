import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

export const NPC_CREATE_PATH = '/npc/create';

export const toNpcDetailPath = (npcId) => `/npc/${npcId}`;

export function useNpcNavigation() {
    const navigate = useNavigate();

    const openNpc = useCallback((npcId) => {
        if (npcId) navigate(toNpcDetailPath(npcId));
    }, [navigate]);

    const openNpcCreate = useCallback(() => navigate(NPC_CREATE_PATH), [navigate]);

    return { openNpc, openNpcCreate };
}
