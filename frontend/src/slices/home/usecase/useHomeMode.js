import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';

export const HOME_MODE = { ROLEPLAY: 'ROLEPLAY', COMBAT: 'COMBAT' };

const HOME_MODE_KEY = 'home.mode';

/** Mode of the home page. It survives a reload, so a running combat stays open. */
export function useHomeMode() {
    const [stored, setMode] = usePersistedState(HOME_MODE_KEY);
    return [stored === HOME_MODE.COMBAT ? HOME_MODE.COMBAT : HOME_MODE.ROLEPLAY, setMode];
}
