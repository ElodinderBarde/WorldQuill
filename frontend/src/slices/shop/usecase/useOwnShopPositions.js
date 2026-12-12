import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import {
    createOwnShopPosition, deleteOwnShopPosition, getShopPositions, renameOwnShopPosition,
} from '../framework/api/shopPositionGateway.js';
import { ownPositions, positionNameProblem, withPosition, withoutPosition } from './shopPositions.js';

const NO_POSITIONS = [];
const IDLE = { busy: false, error: '' };

/** Own positions of the user (settings entry "Positionen"): list, create, rename, delete. */
export function useOwnShopPositions() {
    const { data, setData, loading, error } = useResource(getShopPositions, NO_POSITIONS);
    const [status, setStatus] = useState(IDLE);
    const positions = Array.isArray(data) ? data : NO_POSITIONS;

    // Returns true on success; the backend message (e.g. "noch einem NPC zugewiesen") becomes the error text.
    const run = useCallback(async (action) => {
        setStatus({ busy: true, error: '' });
        try {
            await action();
            setStatus(IDLE);
            return true;
        } catch (err) {
            setStatus({ busy: false, error: err?.message || 'Fehler beim Speichern' });
            return false;
        }
    }, []);

    const checked = useCallback((name, ownId, action) => {
        const problem = positionNameProblem(name, positions, ownId);
        if (problem) {
            setStatus({ busy: false, error: problem });
            return Promise.resolve(false);
        }
        return run(action);
    }, [positions, run]);

    const create = (name) => checked(name, null, async () => {
        const created = await createOwnShopPosition(name.trim());
        setData((current) => withPosition(current, created));
    });

    const rename = (position, name) => checked(name, position.id, async () => {
        const renamed = await renameOwnShopPosition(position.id, name.trim());
        setData((current) => withPosition(current, renamed));
    });

    const remove = (position) => {
        if (!window.confirm(`Position „${position.position}“ löschen?`)) return Promise.resolve(false);
        return run(async () => {
            await deleteOwnShopPosition(position.id);
            setData((current) => withoutPosition(current, position.id));
        });
    };

    return {
        own: ownPositions(positions),
        loading,
        status: error ? { busy: false, error: error.message || 'Positionen konnten nicht geladen werden' } : status,
        create,
        rename,
        remove,
    };
}
