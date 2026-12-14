import { useCallback, useEffect, useState } from 'react';

import { getDayRoutines, resetDayRoutine, saveDayRoutine } from '../framework/api/settlementGateway.js';
import { routineRequest } from './dayRoutine.js';

/** Rows of the list "Tagesablauf"; every change saves at once and replaces the row with the answer. */
export function useDayRoutines() {
    const [routines, setRoutines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [savingId, setSavingId] = useState(null);

    useEffect(() => {
        let active = true;
        getDayRoutines()
            .then((loaded) => {
                if (active) setRoutines(loaded);
            })
            .catch((err) => {
                if (active) setError(err.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const replace = (saved) => setRoutines((current) => current.map((row) => (row.shopTypeId === saved.shopTypeId ? saved : row)));

    const run = useCallback(async (shopTypeId, action) => {
        setSavingId(shopTypeId);
        setError(null);
        try {
            replace(await action());
        } catch (err) {
            setError(err.message);
        } finally {
            setSavingId(null);
        }
    }, []);

    /** change: the fields that change, for example { guestWeight: 5 }. */
    const save = useCallback((routine, change) =>
        run(routine.shopTypeId, () => saveDayRoutine(routine.shopTypeId, routineRequest({ ...routine, ...change }))), [run]);

    const reset = useCallback((routine) => run(routine.shopTypeId, () => resetDayRoutine(routine.shopTypeId)), [run]);

    return { routines, loading, error, savingId, save, reset, clearError: () => setError(null) };
}
