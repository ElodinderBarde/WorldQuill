/**
 * Active party of the user (saved in the database): home page and combat show only its members.
 * No active party: all player characters.
 *
 * @param parties result of useParties (parties and activate)
 */
export function usePartySelection(parties, characters) {
    const party = parties.parties.find((candidate) => candidate.active) ?? null;
    const members = party ? characters.filter((character) => character.partyId === party.id) : characters;
    return { party, members, selectParty: parties.activate };
}
