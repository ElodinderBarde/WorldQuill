import { useCallback, useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { getCampaigns } from '../framework/api/worldGateway.js';
import { activeWorldIdOf } from '../usecase/activeWorld.js';
import { WorldsContext } from '../usecase/worldsContext.js';
import WorldIntroDialog from './WorldIntroDialog.jsx';

// Same key as before the provider existed, so the choice of the World page is kept.
const ACTIVE_WORLD_STORAGE_KEY = 'world.campaignId';
const NOT_LOADED = null;
const NO_WORLDS = [];
const NO_TOUR_STOPS = [];

/**
 * Loads the worlds once for all pages; the World page, the quests and the intro share the active world.
 * Holds the intro: it opens by itself while the user has no world (until he closes it) and on startIntro().
 *
 * @param {{ tourStops?: Array<{ to: string, label: string, text: string }>, children: import('react').ReactNode }} props
 *   tourStops: pages with explanation for the last step of the intro (from the comproot)
 */
export default function WorldsProvider({ tourStops = NO_TOUR_STOPS, children }) {
    const { data, reload } = useResource(getCampaigns, NOT_LOADED);
    const [storedId, setStoredId] = usePersistedState(ACTIVE_WORLD_STORAGE_KEY);
    const [introRequested, setIntroRequested] = useState(false);
    const [introDismissed, setIntroDismissed] = useState(false);

    // Only after a successful load: an unreachable backend must not start the intro.
    const needsWorld = data !== NOT_LOADED && data.length === 0;
    const introOpen = introRequested || (needsWorld && !introDismissed);

    const startIntro = useCallback(() => setIntroRequested(true), []);
    const closeIntro = useCallback(() => {
        setIntroRequested(false);
        setIntroDismissed(true);
    }, []);

    const value = useMemo(() => {
        const worlds = data ?? NO_WORLDS;
        return {
            worlds,
            activeWorldId: activeWorldIdOf(worlds, storedId),
            needsWorld,
            selectWorld: setStoredId,
            reloadWorlds: reload,
            startIntro,
        };
    }, [data, storedId, needsWorld, setStoredId, reload, startIntro]);

    return (
        <WorldsContext.Provider value={value}>
            {children}
            {introOpen && <WorldIntroDialog tourStops={tourStops} onClose={closeIntro} />}
        </WorldsContext.Provider>
    );
}
