import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { APPEARANCE, parchmentSettingOf } from './markdownAppearance.js';

const STORAGE_KEY = 'rq.markdown.parchment';

/** Parchment on or off and its grain, stored in the browser. */
export function useParchmentSetting() {
    const [stored, setStored] = usePersistedState(STORAGE_KEY);
    const setting = parchmentSettingOf(stored);
    const change = (fields) => setStored({ ...setting, ...fields });
    return {
        ...setting,
        appearance: setting.enabled ? APPEARANCE.PARCHMENT : APPEARANCE.PLAIN,
        setEnabled: (enabled) => change({ enabled }),
        setGrain: (grain) => change({ grain }),
    };
}
