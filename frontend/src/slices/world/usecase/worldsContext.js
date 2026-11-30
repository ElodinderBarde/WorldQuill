import { createContext, useContext } from 'react';

export const WorldsContext = createContext(null);

/**
 * Worlds of the user and the active world (chosen on the World page). Requires WorldsProvider (comproot).
 * @returns {{ worlds: Array<{ id: number, campaignName: string }>, activeWorldId: number|null,
 *   needsWorld: boolean, selectWorld: (id: number) => void, reloadWorlds: () => void, startIntro: () => void }}
 *   needsWorld: the list is loaded and empty (the intro is due)
 *   startIntro: opens the intro for a new world
 */
export function useWorlds() {
    return useContext(WorldsContext);
}
