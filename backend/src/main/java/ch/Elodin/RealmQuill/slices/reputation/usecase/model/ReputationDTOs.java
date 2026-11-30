package ch.Elodin.RealmQuill.slices.reputation.usecase.model;

import java.time.Instant;

/** Request and response bodies of the reputation endpoints. */
public final class ReputationDTOs {

    private ReputationDTOs() {
    }

    /**
     * Standing. partyName: clan name or faction text of old rows; playerCharacterId null = whole party.
     * tier: ReputationTier code, the frontend shows the German name.
     */
    public record StandingDTO(Integer id, Integer clanId, String partyName, String locationName, Long playerCharacterId,
                              String playerCharacterName, int amount, String tier, Integer factionId) {
    }

    /** relation: null for the direct change, else the ClanRelation it spread over. */
    public record EffectDTO(StandingDTO standing, String relation, int amountBefore, int change, int amountAfter,
                            String tierAfter) {
    }

    public record EventDTO(long id, int change, int amountAfter, String reason, boolean spread, Instant createdAt) {
    }

    public record ChangeRequest(Integer reputationId, Integer clanId, Long playerCharacterId, int change, String reason,
                                boolean spread, Integer factionId) {
    }

    public record RelationDTO(int sourceClanId, String sourceClanName, int targetClanId, String targetClanName,
                              String relation, int sharePercent, String oldText, String notes) {
    }

    public record RelationRequest(int sourceClanId, int targetClanId, String relation, String notes) {
    }
}
