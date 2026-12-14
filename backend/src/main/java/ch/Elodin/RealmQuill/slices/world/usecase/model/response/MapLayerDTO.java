package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

/** Layer of the map; hiddenByDefault: the map hides it until the user shows it (layer "Wohnhäuser" of a published map). */
public record MapLayerDTO(int id, String name, boolean hiddenByDefault) {
}
