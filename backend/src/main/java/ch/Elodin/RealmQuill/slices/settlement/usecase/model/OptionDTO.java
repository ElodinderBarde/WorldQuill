package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

/** Entry of a dropdown. worldId: world of the entry (factions), null when the entry belongs to no world. */
public record OptionDTO(String value, String label, Long worldId) {
}
