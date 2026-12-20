import { createContext, useContext, useSyncExternalStore } from 'react';
import { getFoundrySettings, subscribeFoundrySettings } from './foundrySettings.js';

/**
 * State of the Foundry connection (FoundryProvider): { settings, status, info, send, refresh, foundryUrl, openFoundry }.
 * Null outside the provider (public pages).
 */
export const FoundryContext = createContext(null);

export function useFoundry() {
    return useContext(FoundryContext);
}

export function useFoundrySettings() {
    return useSyncExternalStore(subscribeFoundrySettings, getFoundrySettings);
}
