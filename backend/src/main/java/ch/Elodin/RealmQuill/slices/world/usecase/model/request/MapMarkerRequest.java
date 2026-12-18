package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

import ch.Elodin.RealmQuill.slices.world.entity.MarkerNoteSource;

/**
 * New or changed marker. noteSource: OWN (default), SHOP or NPC (the marker shares the note of the link). x, y: share of the image (0 ... 1); flag: NPC symbol key (for example "katze"), building key or null; shopId, npcId: optional link; color: key of the palette or null; clanId: optional clan (crest); layerId: optional layer of the map; level: height level (Etage) of a Map Maker map or null.
 */
public record MapMarkerRequest(Double x, Double y, String label, String flag, Integer shopId, Integer npcId,
                               MarkerNoteSource noteSource, String color, Integer clanId,
                               Integer linkedLocationId, Integer layerId, Integer level) {

    public MapMarkerRequest(Double x, Double y, String label, String flag, Integer shopId, Integer npcId) {
        this(x, y, label, flag, shopId, npcId, null, null, null, null, null, null);
    }
}
