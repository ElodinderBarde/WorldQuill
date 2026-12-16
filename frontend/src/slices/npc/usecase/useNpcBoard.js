import { useCallback, useState } from 'react';
import { usePagedResource } from '@/core/adapter/hooks/usePagedResource.js';
import { useDebouncedValue } from '@/core/adapter/hooks/useDebouncedValue.js';
import { useSelection } from '@/core/adapter/hooks/useSelection.js';
import { useFiltersKeptOnBack, useKeepFilters } from '@/core/adapter/hooks/useFiltersKeptOnBack.js';
import { deleteMatchingNpcs, deleteNpcs, getNpcPage, placeUnplacedNpcs } from '../framework/api/npcGateway.js';
import { toggledAll, toggledId } from './npcChecks.js';
import { EMPTY_NPC_FILTERS, parseNpcFilterValue } from './npcFilterRules.js';

const FILTER_STORAGE_KEY = 'rq.npcs.filters';

/** NPC list with filters (they come back after the back button). The backend filters; the list loads further pages while scrolling. */
export function useNpcBoard() {
    const [filters, setFilters] = useState(useFiltersKeptOnBack(FILTER_STORAGE_KEY, EMPTY_NPC_FILTERS));
    useKeepFilters(FILTER_STORAGE_KEY, filters);
    // Typing in the search field must not send one request per key.
    const query = useDebouncedValue(filters);
    const { selected, select } = useSelection();

    const loadPage = useCallback((page) => getNpcPage(query, page), [query]);
    const { items: npcs, totalItems, hasNext, loading, loadMore, reload } = usePagedResource(loadPage);
    const [checked, setChecked] = useState(() => new Set());
    const [busy, setBusy] = useState(false);

    const changeFilter = useCallback((name, rawValue) => {
        setFilters((current) => ({ ...current, [name]: parseNpcFilterValue(name, rawValue) }));
        setChecked(new Set());
    }, []);

    const runBulk = useCallback(async (question, action, doneText) => {
        if (!window.confirm(question)) return;
        setBusy(true);
        try {
            const { count } = await action();
            setChecked(new Set());
            reload();
            alert(doneText(count));
        } catch (err) {
            console.error(err);
            alert(err?.message || 'Die Aktion ist fehlgeschlagen.');
        } finally {
            setBusy(false);
        }
    }, [reload]);

    const bulk = {
        checked,
        busy,
        toggle: (npcId) => setChecked((current) => toggledId(current, npcId)),
        toggleAll: () => setChecked((current) => toggledAll(current, npcs)),
        deleteChecked: () => runBulk(`${checked.size} NPCs mit Familie, Werten und Notiz endgültig löschen?`,
            () => deleteNpcs([...checked]), (count) => `${count} NPCs gelöscht.`),
        deleteFiltered: () => runBulk(`Alle ${totalItems} NPCs des aktuellen Filters endgültig löschen?`,
            () => deleteMatchingNpcs(query), (count) => `${count} NPCs gelöscht.`),
        placeUnplaced: () => runBulk('NPCs ohne Ort (im aktuellen Filter) einem zufälligen Ort ihrer Welt zuordnen?',
            () => placeUnplacedNpcs(query), (count) => `${count} NPCs einem Ort zugeordnet.`),
    };

    return { npcs, totalItems, hasNext, loading, loadMore, filters, changeFilter, selected, select, bulk };
}
