import { useCallback, useState } from 'react';
import { useFilter } from '@/core/adapter/hooks/useFilter.js';
import { useSelection } from '@/core/adapter/hooks/useSelection.js';
import { TEST_BOARD_MONSTERS } from './testBoardData.js';

const EMPTY_FILTERS = { type: '', hg: '' };

function filterTestMonsters(monsters, { type, hg }) {
    let result = monsters;
    if (type) result = result.filter((monster) => monster.type === type);
    if (hg) result = result.filter((monster) => String(monster.hg) === String(hg));
    return result;
}

/** State of the board template test setup. Works with local mock data only. */
export function useTestBoard() {
    const [monsters, setMonsters] = useState(TEST_BOARD_MONSTERS);
    const { filters, setFilter, filtered } = useFilter(monsters, filterTestMonsters, EMPTY_FILTERS);
    const { selected, select, clear } = useSelection();

    const create = useCallback((newMonster) => {
        setMonsters((current) => [...current, { id: Date.now(), ...newMonster, hg: Number(newMonster.hg) }]);
    }, []);

    return { monsters: filtered, filters, setFilter, selected, select, clear, create };
}
