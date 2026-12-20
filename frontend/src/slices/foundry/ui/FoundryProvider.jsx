import { useCallback, useEffect, useMemo, useState } from 'react';
import { BRIDGE_STATUS, createRelayFoundryBridge } from '../adapter/relayFoundryBridge.js';
import * as foundryGateway from '../framework/api/foundryGateway.js';
import { FoundryContext, useFoundrySettings } from '../usecase/foundryContext.js';
import { parseFoundryUrl } from '../usecase/foundryProtocol.js';

/** Same window name for every call: a second click brings the open Foundry window to the front instead of a new one. */
const FOUNDRY_WINDOW_NAME = 'realmquill-foundry';

/** Holds the Foundry connection for the whole app shell (state over the RealmQuill server, see relayFoundryBridge). */
export default function FoundryProvider({ children }) {
    const settings = useFoundrySettings();
    const bridge = useMemo(() => createRelayFoundryBridge({ gateway: foundryGateway }), []);
    const [state, setState] = useState({ status: BRIDGE_STATUS.OFF, info: null });

    useEffect(() => bridge.subscribe(setState), [bridge]);

    useEffect(() => {
        if (settings.enabled) bridge.start(); else bridge.stop();
        return () => bridge.stop();
    }, [bridge, settings.enabled]);

    // Own address in the settings first, otherwise the address the module reports.
    const foundryUrl = settings.url.trim() || state.info?.foundryUrl || '';
    const openFoundry = useCallback(() => {
        const parsed = parseFoundryUrl(foundryUrl);
        if (!parsed.ok) return parsed;
        window.open(parsed.url, FOUNDRY_WINDOW_NAME)?.focus();
        return parsed;
    }, [foundryUrl]);

    const value = useMemo(() => ({
        settings,
        status: state.status,
        info: state.info,
        send: bridge.send,
        refresh: bridge.refresh,
        foundryUrl,
        openFoundry,
    }), [settings, state, bridge, foundryUrl, openFoundry]);

    return <FoundryContext.Provider value={value}>{children}</FoundryContext.Provider>;
}
