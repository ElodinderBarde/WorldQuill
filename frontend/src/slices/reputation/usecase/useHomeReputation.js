import { useCallback, useMemo } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { getClans } from '@/slices/clan/framework/api/clanGateway.js';
import { getReputations } from '../framework/api/reputationGateway.js';
import { toSliders, toggleClan } from './reputationSliders.js';

const CHOSEN_CLANS_KEY = 'home.reputationClanIds';
const NONE = [];
const loadAll = () => Promise.all([getClans(), getReputations()]).then(([clans, standings]) => ({ clans, standings }));

/** Reputation bars of the home page; the chosen clans are remembered in the browser. */
export function useHomeReputation() {
    const { data, reload } = useResource(loadAll, null);
    const [storedClanIds, setChosenClanIds] = usePersistedState(CHOSEN_CLANS_KEY);
    const chosenClanIds = storedClanIds ?? NONE;
    const clans = data?.clans ?? NONE;

    const sliders = useMemo(() => toSliders(clans, data?.standings ?? NONE, chosenClanIds), [clans, data, chosenClanIds]);
    const toggle = useCallback((clanId) => setChosenClanIds(toggleClan(chosenClanIds, clanId)), [chosenClanIds, setChosenClanIds]);

    return { clans, chosenClanIds, sliders, toggle, reload };
}
