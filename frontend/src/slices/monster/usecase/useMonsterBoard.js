import { useMemo } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { useFilter } from '@/core/adapter/hooks/useFilter.js';
import { useSelection } from '@/core/adapter/hooks/useSelection.js';
import { useHiddenToggle } from '@/core/adapter/hooks/useHiddenToggle.js';
import { getMonsterCatalog, setMonsterHidden } from '../framework/api/monsterGateway.js';
import { EMPTY_MONSTER_FILTERS, filterMonsters } from './monsterFilter.js';

const EMPTY_LIST = [];
const INVALID_DATA_MESSAGE = 'Ungültige Datenstruktur vom Server.';
const LOAD_FAILED_MESSAGE = 'Monster konnten nicht geladen werden.';

async function loadMonsters() {
    const monsters = await getMonsterCatalog();
    if (!Array.isArray(monsters)) throw new Error(INVALID_DATA_MESSAGE);
    return monsters;
}

function toErrorMessage(error) {
    if (!error) return null;
    return error.message === INVALID_DATA_MESSAGE ? INVALID_DATA_MESSAGE : LOAD_FAILED_MESSAGE;
}

export function useMonsterBoard() {
    const { data: monsters, setData, loading, error } = useResource(loadMonsters, EMPTY_LIST);
    const { filters, setFilter, filtered } = useFilter(monsters, filterMonsters, EMPTY_MONSTER_FILTERS);
    const { selected, select, clear } = useSelection();
    const hiding = useHiddenToggle(setData, setMonsterHidden);

    // A selection that the filter hides is not shown. The entry comes from the list, so it has the current mark.
    const visibleSelection = useMemo(
        () => (selected ? filtered.find((monster) => monster.id === selected.id) ?? null : null),
        [selected, filtered]
    );

    return {
        monsters: filtered,
        filters,
        setFilter,
        selected: visibleSelection,
        select,
        clear,
        hiding,
        loading,
        error: toErrorMessage(error),
    };
}
