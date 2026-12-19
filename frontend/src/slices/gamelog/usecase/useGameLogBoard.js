import { useState } from 'react';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { useGameLog } from './useGameLog.js';
import { STATISTIC_SPANS } from './gameLogKinds.js';

const DEFAULT_SPAN = STATISTIC_SPANS[1];

/** State of the game log of the active world, shared by the two panels (the span of the statistics loads the log). */
export function useGameLogBoard() {
    const { activeWorldId } = useWorlds();
    const [days, setDays] = useState(DEFAULT_SPAN);
    const gameLog = useGameLog(activeWorldId, days);
    return { gameLog, days, setDays };
}
