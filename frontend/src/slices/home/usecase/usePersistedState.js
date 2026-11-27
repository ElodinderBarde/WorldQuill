import { useEffect, useState } from 'react';
import { loadJson, saveJson } from '@/core/framework/storage/localStore.js';

/**
 * State that is restored from localStorage and written back on every change.
 * loadKey and saveKey are separate because the home page historically uses two keys for the NPC.
 */
export function usePersistedState(loadKey, saveKey = loadKey) {
    const [value, setValue] = useState(() => loadJson(loadKey));

    useEffect(() => {
        saveJson(saveKey, value);
    }, [saveKey, value]);

    return [value, setValue];
}
