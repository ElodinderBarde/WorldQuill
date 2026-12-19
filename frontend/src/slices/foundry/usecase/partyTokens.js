// Characters of the active party as token data for Foundry. Pure function.

/** Picture of Foundry for a token without own picture. */
export const DEFAULT_TOKEN_IMAGE = 'icons/svg/mystery-man.svg';

/**
 * Members of the active party; without an active party no tokens (the DM decides who plays).
 * @returns {Array<{ id: number, name: string, img: string }>}
 */
export function activePartyTokens(parties, characters) {
    const party = (parties ?? []).find((candidate) => candidate.active);
    if (!party) return [];
    return (characters ?? [])
        .filter((character) => character.partyId === party.id)
        .map((character) => ({
            id: character.id,
            name: character.name || character.playerName || `Charakter ${character.id}`,
            img: character.avatarUrl || DEFAULT_TOKEN_IMAGE,
        }));
}
