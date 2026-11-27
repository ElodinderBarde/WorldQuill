import { useCallback } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getNpcById } from '../framework/api/npcGateway.js';

export function useNpcDetail(npcId) {
    const load = useCallback(() => (npcId ? getNpcById(npcId) : null), [npcId]);
    const { data: npc } = useResource(load, null);
    return { npc };
}
