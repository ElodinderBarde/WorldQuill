package ch.Elodin.RealmQuill.slices.map.usecase.model;

/**
 * Body of POST /api/maps/{id}/publish: version of the draft and the choices of the publish dialog.
 * population: inhabitants for the dwellings; null without inhabitants (older clients send none).
 */
public record PublishRequest(long version, boolean markers, boolean shops, boolean npcs, Integer population) {

    public PublicationOptions options() {
        return new PublicationOptions(markers, shops, npcs, population);
    }
}
