package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

/**
 * An item at a marker. mapName: the place, the world or "Stockwerk" (floor of a shop); locationId: the place of the
 * map or null (world map, floor).
 */
public record MapMarkerItemDTO(int id, int markerId, String markerLabel, String mapName, Integer locationId, int itemId,
                               String itemName, String rarity, int quantity, String note) {
}
