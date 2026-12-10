package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.MapPlaceDTO;

import java.util.List;
import java.util.Optional;

/**
 * Port: places (Ortschaften) and worlds of RealmQuill that a map can belong to. Standalone: sample data.
 * In RealmQuill an adapter over the world and location tables of the current user.
 */
public interface MapPlaceDirectory {

    List<MapPlaceDTO> worlds();

    /** Places of one world; all places of the user when worldId is null. */
    List<MapPlaceDTO> places(Long worldId);

    Optional<MapPlaceDTO> place(long placeId);

    Optional<MapPlaceDTO> world(long worldId);
}
