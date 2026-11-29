package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

/**
 * New or changed marker. x, y: share of the image (0 ... 1); flag: NPC symbol a ... z, building key or null; shopId, npcId: optional link.
 */
public record MapMarkerRequest(Double x, Double y, String label, String flag, Integer shopId, Integer npcId) {
}
