package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

/** Marker of a map with the names of the linked shop and NPC and the text of its note. */
public record MapMarkerDTO(int id, double x, double y, String label, String flag,
                           Integer shopId, String shopName, Integer npcId, String npcName,
                           Long noteId, String notes) {
}
