package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.DrawnMapHeader;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;

import java.time.Instant;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/** Persistence of the drawn maps. */
public interface DrawnMapGateway {

    /** All maps of the owner (drafts and live maps) without document, last changed first. */
    List<DrawnMapHeader> findHeadersByOwner(long ownerId);

    Optional<DrawnMap> findById(long id);

    /** The open draft of a live map, if one exists. */
    Optional<DrawnMap> findDraftOf(long liveMapId);

    DrawnMap save(DrawnMap map);

    /**
     * Name, type and place without a new version: the version guards only the document (autosave). Like that a
     * change of the basic data in one dialog never blocks the autosave of the drawing.
     */
    void saveBasicData(long id, String name, MapType type, Long placeId, Long worldId, Instant updatedAt);

    /** File key of the preview picture, without a new version (the preview is saved beside the autosave). */
    void savePreviewKey(long id, String previewKey);

    /**
     * The live map of the owner for a place; the last published one when there are several. Interiors carry the place
     * of their town but are never the map of the place.
     */
    Optional<DrawnMap> findLiveForPlace(long ownerId, long placeId);

    /** The live world map (type WORLD) of the owner for a world; the last published one when there are several. */
    Optional<DrawnMap> findLiveForWorld(long ownerId, long worldId);

    /**
     * Ids of all maps of the owner that belong to the world: bound to the world or to one of the places (drafts and
     * generated interiors included).
     */
    List<Long> findIdsOfWorld(long ownerId, long worldId, Collection<Long> placeIds);

    /** The live map generated from one stamp (sourceElementId) of the map sourceMapId, e.g. the interior of a building. */
    Optional<DrawnMap> findLiveBySource(long ownerId, long sourceMapId, String sourceElementId);

    void delete(DrawnMap map);
}
