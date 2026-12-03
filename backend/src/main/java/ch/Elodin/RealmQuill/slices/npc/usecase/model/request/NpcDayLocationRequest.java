package ch.Elodin.RealmQuill.slices.npc.usecase.model.request;

/** Place at one time of day: location (null: none) and a position inside it (free text, max. 100). Both empty: no entry. */
public record NpcDayLocationRequest(Integer locationId, String position) {
}
