import { useCallback, useEffect, useState } from 'react';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { adjustDashboardFigure, getDashboardFigures } from '../framework/api/dashboardGateway.js';
import { DASHBOARD_SCOPE, scopeWorldId, withAdjusted } from './dashboardFigures.js';

const SCOPE_KEY = 'dashboard.scope';
const LOAD_FAILED_MESSAGE = 'Kennzahlen nicht geladen.';
const SAVE_FAILED_MESSAGE = 'Nicht gespeichert.';

/**
 * Figures of the dashboard in the chosen scope (active world or all worlds; the choice stays in this browser).
 * adjust changes a figure in the active world, also in the scope "all worlds".
 */
export function useDashboard() {
    const { activeWorldId } = useWorlds();
    const [storedScope, setScope] = usePersistedState(SCOPE_KEY);
    const scope = storedScope ?? DASHBOARD_SCOPE.WORLD;
    const worldId = scopeWorldId(scope, activeWorldId);
    const [values, setValues] = useState([]);
    const [message, setMessage] = useState(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let active = true;
        getDashboardFigures(worldId)
            .then((loaded) => {
                if (active) setValues(Array.isArray(loaded) ? loaded : []);
            })
            .catch((err) => {
                if (active) setMessage(err?.message || LOAD_FAILED_MESSAGE);
            });
        return () => {
            active = false;
        };
    }, [worldId]);

    const adjust = useCallback(async (figure, delta) => {
        setBusy(true);
        setMessage(null);
        try {
            const saved = await adjustDashboardFigure(figure, activeWorldId ?? null, delta);
            setValues((current) => withAdjusted(current, saved, delta, scope));
        } catch (err) {
            setMessage(err?.message || SAVE_FAILED_MESSAGE);
        } finally {
            setBusy(false);
        }
    }, [activeWorldId, scope]);

    return { values, scope, setScope, hasWorld: activeWorldId != null, adjust, busy, message };
}
