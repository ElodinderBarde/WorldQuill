package ch.Elodin.RealmQuill.slices.map.usecase.model;

/** One layer picture of an upload; the n-th entry belongs to the n-th file. key: layer id or "background". */
public record RenderLayerRequest(String key, String name, String kind, int level, boolean hiddenByDefault) {
}
