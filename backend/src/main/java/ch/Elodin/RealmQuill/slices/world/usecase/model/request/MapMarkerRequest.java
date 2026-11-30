package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

import ch.Elodin.RealmQuill.slices.world.entity.MarkerNoteSource;

/**
 * New or changed marker. noteSource: OWN (default), SHOP or NPC (the marker shares the note of the link). x, y: share of the image (0 ... 1); flag: NPC symbol a ... z, building key or null; shopId, npcId: optional link.
 */
public record MapMarkerRequest(Double x, Double y, String label, String flag, Integer shopId, Integer npcId,
                               MarkerNoteSource noteSource) {

    public MapMarkerRequest(Double x, Double y, String label, String flag, Integer shopId, Integer npcId) {
        this(x, y, label, flag, shopId, npcId, null);
    }
}
