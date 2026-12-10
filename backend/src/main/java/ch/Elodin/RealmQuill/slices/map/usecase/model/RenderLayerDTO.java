package ch.Elodin.RealmQuill.slices.map.usecase.model;

/** One layer picture of a live map, bottom first. */
public record RenderLayerDTO(String key, String name, String kind, int level, boolean hiddenByDefault) {
}
