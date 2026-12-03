package ch.Elodin.RealmQuill.slices.npc.usecase.model.request;

/** Home of an NPC: location (null: none) and optionally a marker on the map of this location. */
public record NpcHomeRequest(Integer locationId, Integer markerId) {
}
