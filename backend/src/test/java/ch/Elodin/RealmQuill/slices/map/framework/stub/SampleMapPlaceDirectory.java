package ch.Elodin.RealmQuill.slices.map.framework.stub;

import ch.Elodin.RealmQuill.slices.map.usecase.MapPlaceDirectory;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MapPlaceDTO;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

/** Standalone only: invented worlds and places. Merge: replace with an adapter over campaign and location. */
public class SampleMapPlaceDirectory implements MapPlaceDirectory {

    private static final List<MapPlaceDTO> WORLDS = List.of(
            new MapPlaceDTO(1, "Testwelt Aurelia", null),
            new MapPlaceDTO(2, "Testwelt Nordmark", null));

    private static final List<MapPlaceDTO> PLACES = List.of(
            new MapPlaceDTO(11, "Kaltenbach", 1L),
            new MapPlaceDTO(12, "Silberhafen", 1L),
            new MapPlaceDTO(13, "Ruine Dornwacht", 1L),
            new MapPlaceDTO(21, "Eisenfels", 2L),
            new MapPlaceDTO(22, "Frosthain", 2L));

    @Override
    public List<MapPlaceDTO> worlds() {
        return WORLDS;
    }

    @Override
    public List<MapPlaceDTO> places(Long worldId) {
        return worldId == null ? PLACES : PLACES.stream().filter(place -> Objects.equals(place.worldId(), worldId)).toList();
    }

    @Override
    public Optional<MapPlaceDTO> place(long placeId) {
        return PLACES.stream().filter(place -> place.id() == placeId).findFirst();
    }

    @Override
    public Optional<MapPlaceDTO> world(long worldId) {
        return WORLDS.stream().filter(world -> world.id() == worldId).findFirst();
    }
}
