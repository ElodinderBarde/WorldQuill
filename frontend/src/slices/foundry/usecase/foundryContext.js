import { createContext, useContext, useSyncExternalStore } from 'react';
import { getFoundrySettings, subscribeFoundrySettings } from './foundrySettings.js';

/** Which surface fills the page below the navbar. */
export const FOUNDRY_VIEW = Object.freeze({ REALMQUILL: 'realmquill', FOUNDRY: 'foundry' });

/**
 * State of the Foundry connection (FoundryProvider): { settings, status, info, view, setView, toggleView,
 * connect, disconnect, send, frameRef, onFrameLoad }. Null outside the provider (public pages).
 */
export const FoundryContext = createContext(null);

export function useFoundry() {
    return useContext(FoundryContext);
}

export function useFoundrySettings() {
    return useSyncExternalStore(subscribeFoundrySettings, getFoundrySettings);
}
