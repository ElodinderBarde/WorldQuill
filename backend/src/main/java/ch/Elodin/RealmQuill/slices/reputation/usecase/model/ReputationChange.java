package ch.Elodin.RealmQuill.slices.reputation.usecase.model;

/**
 * Requested change of a reputation. reputationId (existing standing), clanId or factionId (+ playerCharacterId,
 * null = party) names the standing; a missing standing with a clan or faction is created.
 * spread: the change also affects the clans related to the clan (not for factions).
 */
public record ReputationChange(Integer reputationId, Integer clanId, Long playerCharacterId, int change, String reason,
                               boolean spread, Integer factionId) {

    public ReputationChange(Integer reputationId, Integer clanId, Long playerCharacterId, int change, String reason,
                            boolean spread) {
        this(reputationId, clanId, playerCharacterId, change, reason, spread, null);
    }
}
