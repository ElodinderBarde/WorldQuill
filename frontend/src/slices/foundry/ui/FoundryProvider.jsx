import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BRIDGE_STATUS, createPostMessageFoundryBridge } from '../adapter/postMessageFoundryBridge.js';
import { FOUNDRY_VIEW, FoundryContext, useFoundrySettings } from '../usecase/foundryContext.js';
import { parseFoundryUrl } from '../usecase/foundryProtocol.js';
import { setFoundrySettings } from '../usecase/foundrySettings.js';
import FoundryInstallGuide from './FoundryInstallGuide.jsx';

/**
 * Holds the Foundry connection for the whole app shell. The frame (FoundryHost) stays in the page while the switch
 * is on, also while RealmQuill shows: switching the view loads nothing and Foundry keeps running.
 */
export default function FoundryProvider({ children }) {
    const settings = useFoundrySettings();
    const frameRef = useRef(null);
    const [status, setStatus] = useState(BRIDGE_STATUS.OFF);
    const [info, setInfo] = useState(null);
    const [view, setView] = useState(FOUNDRY_VIEW.REALMQUILL);
    // Address of the open frame; null = no frame. Changes only with "Verbinden", not while the user types.
    const [frameUrl, setFrameUrl] = useState(null);
    const [guideOpen, setGuideOpen] = useState(false);
    const parsed = useMemo(() => (frameUrl ? parseFoundryUrl(frameUrl) : null), [frameUrl]);

    const bridge = useMemo(() => (parsed?.ok
        ? createPostMessageFoundryBridge({ getFrameWindow: () => frameRef.current?.contentWindow ?? null, origin: parsed.origin })
        : null), [parsed]);

    useEffect(() => {
        if (!bridge) return undefined;
        const unsubscribe = bridge.subscribe((event) => {
            if (event.kind !== 'status') return;
            setStatus(event.status);
            setInfo(event.info);
            // Without the module there is no view: close the frame and show how to install the module.
            if (event.status === BRIDGE_STATUS.MODULE_MISSING) {
                setFrameUrl(null);
                setView(FOUNDRY_VIEW.REALMQUILL);
                setGuideOpen(true);
            }
        });
        return () => { unsubscribe(); bridge.dispose(); };
    }, [bridge]);

    // Switch off: close the frame and go back to RealmQuill.
    useEffect(() => {
        if (settings.enabled) return;
        setFrameUrl(null);
        setStatus(BRIDGE_STATUS.OFF);
        setView(FOUNDRY_VIEW.REALMQUILL);
    }, [settings.enabled]);

    const connect = useCallback(() => {
        const result = parseFoundryUrl(settings.url);
        if (!result.ok) return result;
        setFoundrySettings({ url: result.url });
        setStatus(BRIDGE_STATUS.LOADING);
        setGuideOpen(false);
        setFrameUrl(result.url);
        return result;
    }, [settings.url]);

    const disconnect = useCallback(() => {
        setFrameUrl(null);
        setStatus(BRIDGE_STATUS.OFF);
        setView(FOUNDRY_VIEW.REALMQUILL);
    }, []);

    const value = useMemo(() => ({
        settings,
        status,
        info,
        view,
        frameUrl,
        frameRef,
        setView,
        toggleView: () => setView((current) => (current === FOUNDRY_VIEW.FOUNDRY ? FOUNDRY_VIEW.REALMQUILL : FOUNDRY_VIEW.FOUNDRY)),
        connect,
        disconnect,
        onFrameLoad: () => bridge?.connect(),
        send: (command, args) => (bridge ? bridge.send(command, args) : Promise.reject(new Error('Keine Verbindung zu Foundry.'))),
    }), [settings, status, info, view, frameUrl, connect, disconnect, bridge]);

    return (
        <FoundryContext.Provider value={value}>
            {children}
            {guideOpen && <FoundryInstallGuide onClose={() => setGuideOpen(false)} onRetry={connect} />}
        </FoundryContext.Provider>
    );
}
