import { useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getGraphPositions, resetGraphPositions, saveGraphPosition } from '../framework/api/reputationGateway.js';
import { positionRequest, positionsByNode } from './graphLayout.js';

const NONE = [];
const NO_MOVES = new Map();

/**
 * Node positions of the relation graph, stored per user. A move shows at once and is saved in the background;
 * if saving fails, the node goes back to its stored position.
 */
export function useGraphLayout() {
    const { data, reload } = useResource(getGraphPositions, NONE);
    const [moves, setMoves] = useState(NO_MOVES);
    const [message, setMessage] = useState('');
    const positions = useMemo(() => new Map([...positionsByNode(data ?? NONE), ...moves]), [data, moves]);

    const forget = (nodeId) => setMoves((previous) => {
        const next = new Map(previous);
        next.delete(nodeId);
        return next;
    });

    const place = async (node, point) => {
        setMessage('');
        setMoves((previous) => new Map(previous).set(node.id, point));
        try {
            await saveGraphPosition(positionRequest(node, point));
        } catch (err) {
            forget(node.id);
            setMessage(err?.message ?? 'Position nicht gespeichert');
        }
    };

    const reset = async () => {
        setMessage('');
        try {
            await resetGraphPositions();
            setMoves(NO_MOVES);
            await reload();
        } catch (err) {
            setMessage(err?.message ?? 'Anordnung nicht zurückgesetzt');
        }
    };

    return { positions, hasOwnLayout: positions.size > 0, message, place, reset };
}
