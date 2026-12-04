package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

/** Layer of the map: name 1 ... 40 characters, unique per user. */
public record MapLayerRequest(String name) {
}
