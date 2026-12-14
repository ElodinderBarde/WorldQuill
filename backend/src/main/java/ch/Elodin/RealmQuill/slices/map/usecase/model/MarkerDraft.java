package ch.Elodin.RealmQuill.slices.map.usecase.model;

/** Marker that publishing sets on the place map. shopId: linked shop or null; layerId: layer of the marker or null. */
public record MarkerDraft(double x, double y, String label, String flag, Integer shopId, Integer layerId) {

    /** Marker without layer. */
    public MarkerDraft(double x, double y, String label, String flag, Integer shopId) {
        this(x, y, label, flag, shopId, null);
    }
}
