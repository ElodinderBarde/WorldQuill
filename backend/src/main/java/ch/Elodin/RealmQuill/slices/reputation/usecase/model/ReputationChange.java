package ch.Elodin.RealmQuill.slices.reputation.usecase.model;

/**
 * Requested change of a reputation. Either reputationId (existing standing) or clanId (+ playerCharacterId,
 * null = party) names the standing; a missing standing with a clan is created.
 * spread: the change also affects the clans related to the clan.
 */
public record ReputationChange(Integer reputationId, Integer clanId, Long playerCharacterId, int change, String reason,
                               boolean spread) {
}
