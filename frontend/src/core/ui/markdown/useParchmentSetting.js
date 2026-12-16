import { useSyncExternalStore } from 'react';
import { loadJson, saveJson } from '@/core/framework/storage/localStore.js';
import { APPEARANCE, parchmentSettingOf } from './markdownAppearance.js';

const STORAGE_KEY = 'rq.markdown.parchment';

// One store for every component: a change in the settings dialog shows at once in an open note.
const listeners = new Set();
let current = parchmentSettingOf(loadJson(STORAGE_KEY));

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

const snapshot = () => current;

function store(fields) {
    current = parchmentSettingOf({ ...current, ...fields });
    saveJson(STORAGE_KEY, current);
    listeners.forEach((listener) => listener());
}

/** Look of the texts (parchment, grain, old fonts), stored in the browser. */
export function useParchmentSetting() {
    const setting = useSyncExternalStore(subscribe, snapshot);
    return {
        ...setting,
        appearance: setting.enabled ? APPEARANCE.PARCHMENT : APPEARANCE.PLAIN,
        setEnabled: (enabled) => store({ enabled }),
        setGrain: (grain) => store({ grain }),
        /** fields: for example { headings: true } or { parchmentOnly: false }. */
        change: store,
    };
}
