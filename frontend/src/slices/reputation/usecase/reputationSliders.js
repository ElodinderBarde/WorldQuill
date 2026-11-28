// Reputation bars of the home page (prototype: "Konföderation: Befreundet" with a red-to-green bar). Pure functions.

export const REPUTATION_MIN = -1000;
export const REPUTATION_MAX = 1000;

/** Position of the marker on the bar in percent (0 = hated, 100 = revered). */
export function markerPercent(amount) {
    const clamped = Math.max(REPUTATION_MIN, Math.min(REPUTATION_MAX, amount ?? 0));
    return ((clamped - REPUTATION_MIN) / (REPUTATION_MAX - REPUTATION_MIN)) * 100;
}

/**
 * One bar per chosen clan with the standing of the whole party (not of a single player); the oldest standing
 * of a clan counts, like on the reputation page. A clan without standing is neutral.
 */
export function toSliders(clans, standings, chosenClanIds) {
    const partyStanding = new Map();
    [...standings].sort((left, right) => left.id - right.id).forEach((standing) => {
        if (standing.playerCharacterId == null && standing.clanId != null && !partyStanding.has(standing.clanId)) {
            partyStanding.set(standing.clanId, standing);
        }
    });
    return chosenClanIds
        .map((clanId) => clans.find((clan) => clan.id === clanId))
        .filter(Boolean)
        .map((clan) => {
            const standing = partyStanding.get(clan.id);
            return { clanId: clan.id, name: clan.clan, amount: standing?.amount ?? 0, tier: standing?.tier ?? 'NEUTRAL' };
        });
}

/** Adds or removes a clan from the chosen ones (no limit). */
export const toggleClan = (chosenClanIds, clanId) => (chosenClanIds.includes(clanId)
    ? chosenClanIds.filter((id) => id !== clanId)
    : [...chosenClanIds, clanId]);
