package ch.Elodin.RealmQuill.slices.world.usecase;

/** Port: an image id is a floor of a shop interior of the current user (else NotFoundException). */
public interface InteriorFloorCheck {

    void requireFloor(long imageId);
}
