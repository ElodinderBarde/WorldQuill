package ch.Elodin.RealmQuill.slices.map.usecase.model;

/** Body of POST /api/maps/{id}/publish: version of the draft and the choices of the publish dialog. */
public record PublishRequest(long version, boolean markers, boolean shops, boolean npcs) {

    public PublicationOptions options() {
        return new PublicationOptions(markers, shops, npcs);
    }
}
