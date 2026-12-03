package ch.Elodin.RealmQuill.slices.reputation.usecase.model;

/** Node position in the relation graph. Request and answer: exactly one of clanId and factionId is set. */
public record RelationGraphPositionDTO(Integer clanId, Integer factionId, double x, double y) {
}
