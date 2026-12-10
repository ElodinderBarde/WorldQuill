package ch.Elodin.RealmQuill.slices.settlement.entity;

/** The place that the generator fills: input of the rule check. Null fields fit no condition on that field. */
public record SettlementContext(Long worldId, Long factionId, PlaceKind placeKind, String mapType) {
}
