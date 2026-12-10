package ch.Elodin.RealmQuill.slices.map.usecase.model;

/** Marker that publishing sets on the place map. shopId: linked shop or null. */
public record MarkerDraft(double x, double y, String label, String flag, Integer shopId) {
}
