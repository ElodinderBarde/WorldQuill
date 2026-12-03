// Filter of the player characters on the players page. Pure functions.

export const ALL = 'all';
export const WITHOUT_PARTY = 'none';

export const NO_FILTER = { search: '', partyId: ALL, npcClass: ALL, onlyActiveParty: false };

const includesText = (value, needle) => (value ?? '').toLowerCase().includes(needle);

const matchesParty = (character, partyId) => {
    if (partyId === ALL) return true;
    if (partyId === WITHOUT_PARTY) return character.partyId == null;
    return String(character.partyId) === partyId;
};

/**
 * Characters that pass all parts of the filter.
 * search: part of the character name or of the player name. onlyActiveParty without active party: all.
 */
export function filterCharacters(characters, filter, activePartyId) {
    const needle = filter.search.trim().toLowerCase();
    return characters.filter((character) => (!needle || includesText(character.characterName, needle) || includesText(character.playerName, needle))
        && matchesParty(character, filter.partyId)
        && (filter.npcClass === ALL || character.npcClass === filter.npcClass)
        && (!filter.onlyActiveParty || activePartyId == null || character.partyId === activePartyId));
}

/** Classes of the characters, each once, sorted; characters without class are left out. */
export const classesOf = (characters) => [...new Set(characters.map((character) => character.npcClass).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right, 'de'));

export const isFiltered = (filter) => filter.search.trim() !== '' || filter.partyId !== ALL || filter.npcClass !== ALL
    || filter.onlyActiveParty;
