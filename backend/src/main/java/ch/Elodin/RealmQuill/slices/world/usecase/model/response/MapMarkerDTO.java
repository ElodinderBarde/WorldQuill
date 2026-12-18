package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

/**
 * Marker of a map with the names of the linked shop and NPC. notes: text of the shown note (own note, or the note
 * of the shop or NPC when noteSource says so).
 */
public record MapMarkerDTO(int id, double x, double y, String label, String flag, String color,
                           Integer shopId, String shopName, Integer npcId, String npcName, Integer clanId, String clanName,
                           Integer linkedLocationId, String linkedLocationName,
                           Long noteId, String notes, String noteSource, Integer layerId, Integer level) {
}
