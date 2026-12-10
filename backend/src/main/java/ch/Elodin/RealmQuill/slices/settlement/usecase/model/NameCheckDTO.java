package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

/** Result of the duplicate check of a manual name: only a hint, the user may keep the name. */
public record NameCheckDTO(boolean taken, String hint) {
}
