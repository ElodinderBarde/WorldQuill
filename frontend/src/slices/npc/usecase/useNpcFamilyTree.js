import { useCallback, useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { addNpcRelative, generateNpcFamily, getNpcFamilyTree, removeNpcRelative } from '../framework/api/npcGateway.js';
import { toRelativeEntries, toTreeRelatives } from '../adapter/familyTreeConverter.js';

const NO_RELATIONS = [];

/**
 * Relatives of the NPC for the family tree; reloads when the page shows another NPC.
 * addRelative and removeRelative save at once and reload the tree. On an error they set changeError and reject.
 */
export function useNpcFamilyTree(npcId) {
    const load = useCallback(() => getNpcFamilyTree(npcId), [npcId]);
    const { data, loading, error, reload } = useResource(load, NO_RELATIONS);
    const [busy, setBusy] = useState(false);
    const [changeError, setChangeError] = useState(null);
    const relatives = useMemo(() => toTreeRelatives(data), [data]);
    const entries = useMemo(() => toRelativeEntries(data), [data]);

    const change = useCallback(async (save) => {
        setBusy(true);
        setChangeError(null);
        try {
            await save();
            reload();
        } catch (err) {
            console.error(err);
            setChangeError(err);
            throw err;
        } finally {
            setBusy(false);
        }
    }, [reload]);

    const addRelative = useCallback(
        (entry) => change(() => addNpcRelative(npcId, entry.npcId, entry.relationType)), [change, npcId]);
    const removeRelative = useCallback(
        (relativeId) => change(() => removeNpcRelative(npcId, relativeId)), [change, npcId]);

    const generateFamily = useCallback((count) => change(() => generateNpcFamily(npcId, count)), [change, npcId]);

    return { relatives, entries, loading, error, busy, changeError, addRelative, removeRelative, generateFamily };
}
