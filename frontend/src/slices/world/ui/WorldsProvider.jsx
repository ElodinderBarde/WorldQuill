import { useMemo } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { getCampaigns } from '../framework/api/worldGateway.js';
import { activeWorldIdOf } from '../usecase/activeWorld.js';
import { WorldsContext } from '../usecase/worldsContext.js';

// Same key as before the provider existed, so the choice of the World page is kept.
const ACTIVE_WORLD_STORAGE_KEY = 'world.campaignId';
const NOT_LOADED = null;
const NO_WORLDS = [];

/** Loads the worlds once for all pages; the World page, the quests and the intro share the active world. */
export default function WorldsProvider({ children }) {
    const { data, reload } = useResource(getCampaigns, NOT_LOADED);
    const [storedId, setStoredId] = usePersistedState(ACTIVE_WORLD_STORAGE_KEY);

    const value = useMemo(() => {
        const worlds = data ?? NO_WORLDS;
        return {
            worlds,
            activeWorldId: activeWorldIdOf(worlds, storedId),
            // Only after a successful load: an unreachable backend must not start the intro.
            needsWorld: data !== NOT_LOADED && worlds.length === 0,
            selectWorld: setStoredId,
            reloadWorlds: reload,
        };
    }, [data, storedId, setStoredId, reload]);

    return <WorldsContext.Provider value={value}>{children}</WorldsContext.Provider>;
}
