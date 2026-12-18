package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

/**
 * Place of the test run dropdown. factionId: ruling faction or null; kind: PlaceKind name. The frontend groups the
 * places by world, faction and kind like every place list.
 */
public record PlaceOptionDTO(String value, String label, Long worldId, Long factionId, String kind) {
}
