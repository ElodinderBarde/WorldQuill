// Foundry settings of this browser (switch and address), as a small store: every part of the page sees a change at once.
// In the browser: the address only opens Foundry in a window; the coupling itself is stored on the server.
import { loadJson, saveJson } from '@/core/framework/storage/localStore.js';

const STORAGE_KEY = 'rq.foundry.v1';
const DEFAULT_SETTINGS = Object.freeze({ enabled: false, url: '' });

let settings = { ...DEFAULT_SETTINGS, ...(loadJson(STORAGE_KEY) ?? {}) };
const listeners = new Set();

export function getFoundrySettings() {
    return settings;
}

export function setFoundrySettings(change) {
    settings = { ...settings, ...change };
    saveJson(STORAGE_KEY, settings);
    listeners.forEach((listener) => listener());
}

export function subscribeFoundrySettings(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}
