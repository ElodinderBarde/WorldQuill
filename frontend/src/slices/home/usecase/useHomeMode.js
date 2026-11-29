import { useSyncExternalStore } from 'react';
import { loadJson, saveJson } from '@/core/framework/storage/localStore.js';

export const HOME_MODE = { ROLEPLAY: 'ROLEPLAY', COMBAT: 'COMBAT' };

const HOME_MODE_KEY = 'home.mode';

// One shared value: the switch in the navigation and the home page must show the same mode.
const listeners = new Set();
let currentMode = loadJson(HOME_MODE_KEY) === HOME_MODE.COMBAT ? HOME_MODE.COMBAT : HOME_MODE.ROLEPLAY;

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/** Changes the mode for all components. It survives a reload, so a running combat stays open. */
export function setHomeMode(mode) {
    currentMode = mode;
    saveJson(HOME_MODE_KEY, mode);
    listeners.forEach((listener) => listener());
}

/** Mode of the home page: [mode, setMode]. */
export function useHomeMode() {
    return [useSyncExternalStore(subscribe, () => currentMode), setHomeMode];
}
