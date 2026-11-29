import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';

const SELECTED_PARTY_KEY = 'home.partyId';

/** Party chosen on the home page (role play and combat use the same one). null: all player characters. */
export function usePartySelection(parties, characters) {
    const [partyId, setPartyId] = usePersistedState(SELECTED_PARTY_KEY);
    const party = parties.find((candidate) => candidate.id === partyId) ?? null;
    const members = party ? characters.filter((character) => character.partyId === party.id) : characters;
    return { party, members, selectParty: setPartyId };
}
