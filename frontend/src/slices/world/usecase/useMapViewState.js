import { useCallback, useEffect, useRef, useState } from 'react';
import { loadJson } from '@/core/framework/storage/localStore.js';
import { getMapViewState, saveMapViewState } from '../framework/api/mapViewStateGateway.js';
import { EMPTY_VIEW_STATE, legacyViewState, normalizeViewState } from '../adapter/mapVisibility.js';

// Until step 210 the browser stored hidden layers and sub-groups for all maps; a map without stored state starts so.
const LEGACY_LAYERS_KEY = 'map.hiddenLayers';
const LEGACY_SYMBOLS_KEY = 'map.hiddenLayerSymbols';
// Several clicks in a row (eye after eye) become one request.
const SAVE_DELAY_MS = 500;

/**
 * What the user hides on one map (layers, sub-groups, markers, zones), stored per user and map in the database.
 * Every change shows at once and is saved after a short pause; a pending change is saved when the map changes.
 * @param {{ kind: string, id: number }|null} scope map (adapter/mapFrames.js); null: no map, nothing is loaded
 * @returns {{ state, change(update: (state) => state), message: string }}
 */
export function useMapViewState(scope) {
    const [state, setState] = useState(EMPTY_VIEW_STATE);
    const [message, setMessage] = useState('');
    const scopeKind = scope?.kind ?? null;
    const scopeId = scope?.id ?? null;
    // Change not saved yet: { scope, state }; saved by the timer or when the map changes.
    const pending = useRef(null);
    const timer = useRef(null);

    const flush = useCallback(() => {
        clearTimeout(timer.current);
        timer.current = null;
        const change = pending.current;
        pending.current = null;
        if (!change) return;
        saveMapViewState(change.scope, change.state)
            .catch((err) => setMessage(err?.message ?? 'Ausgeblendete Ebenen nicht gespeichert.'));
    }, []);

    useEffect(() => {
        let active = true;
        setState(EMPTY_VIEW_STATE);
        setMessage('');
        if (scopeKind == null || scopeId == null) return undefined;
        getMapViewState({ kind: scopeKind, id: scopeId })
            .then((loaded) => {
                if (!active) return;
                setState(loaded?.stored
                    ? normalizeViewState(loaded)
                    : legacyViewState(loadJson(LEGACY_LAYERS_KEY), loadJson(LEGACY_SYMBOLS_KEY)));
            })
            .catch((err) => { if (active) setMessage(err?.message ?? 'Ausgeblendete Ebenen nicht geladen.'); });
        return () => {
            active = false;
            flush();
        };
    }, [scopeKind, scopeId, flush]);

    const change = useCallback((update) => {
        if (scopeKind == null || scopeId == null) return;
        setState((current) => {
            const next = normalizeViewState(update(current));
            pending.current = { scope: { kind: scopeKind, id: scopeId }, state: next };
            return next;
        });
        clearTimeout(timer.current);
        timer.current = setTimeout(flush, SAVE_DELAY_MS);
    }, [scopeKind, scopeId, flush]);

    return { state, change, message };
}
