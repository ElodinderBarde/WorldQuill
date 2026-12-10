package ch.Elodin.RealmQuill.slices.map.usecase.model;

/** Building stamp of a live map. x, y: share of the map (0 ... 1), as the markers of the place map use them. */
public record PublishedBuilding(String elementId, String assetName, String flag, double x, double y) {
}
