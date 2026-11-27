import { useEffect, useState } from 'react';
import { loadJson, saveJson } from '@/core/framework/storage/localStore.js';

/** State that is restored from localStorage and written back under the same key on every change. */
export function usePersistedState(storageKey) {
    const [value, setValue] = useState(() => loadJson(storageKey));

    useEffect(() => {
        saveJson(storageKey, value);
    }, [storageKey, value]);

    return [value, setValue];
}
