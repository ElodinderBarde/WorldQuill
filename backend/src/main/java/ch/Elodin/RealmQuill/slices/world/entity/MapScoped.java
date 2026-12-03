package ch.Elodin.RealmQuill.slices.world.entity;

/** Something that lies on exactly one map: a place, the world map of a world, or a floor of a shop interior. */
public interface MapScoped {

    void setLocation(Location location);

    void setCampaign(Campaign campaign);

    /** Floor of a shop interior: id of the gallery image. */
    void setImageId(Long imageId);
}
