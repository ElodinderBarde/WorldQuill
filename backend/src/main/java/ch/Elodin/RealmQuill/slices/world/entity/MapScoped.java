package ch.Elodin.RealmQuill.slices.world.entity;

/**
 * Something that lies on exactly one map: a place, the world map of a world, a floor of a shop interior (gallery
 * image) or the drawn floor of a shop interior (Map Maker map).
 */
public interface MapScoped {

    void setLocation(Location location);

    void setCampaign(Campaign campaign);

    /** Floor of a shop interior: id of the gallery image. */
    void setImageId(Long imageId);

    /** Drawn floor of a shop interior: id of the live Map Maker interior map. */
    void setDrawnMapId(Long drawnMapId);
}
