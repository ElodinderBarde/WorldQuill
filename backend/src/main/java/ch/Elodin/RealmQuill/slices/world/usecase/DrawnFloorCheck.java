package ch.Elodin.RealmQuill.slices.world.usecase;

/** Port: a map id is a live map of the Map Maker of the current user (the drawn floor of a shop interior) (else NotFoundException). */
public interface DrawnFloorCheck {

    void requireDrawnFloor(long drawnMapId);
}
