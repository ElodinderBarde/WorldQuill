package ch.Elodin.RealmQuill.slices.map.adapter.persistence;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.DrawnMapHeader;
import ch.Elodin.RealmQuill.slices.map.entity.MapStatus;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import ch.Elodin.RealmQuill.slices.map.framework.persistence.DrawnMapRepository;
import ch.Elodin.RealmQuill.slices.map.usecase.DrawnMapGateway;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Component
public class JpaDrawnMapGateway implements DrawnMapGateway {

    /** Place id that never exists (ids start at 1). */
    private static final long NO_PLACE = 0L;

    private final DrawnMapRepository maps;

    public JpaDrawnMapGateway(DrawnMapRepository maps) {
        this.maps = maps;
    }

    @Override
    public List<DrawnMapHeader> findHeadersByOwner(long ownerId) {
        return maps.findHeadersByOwner(ownerId);
    }

    @Override
    public Optional<DrawnMap> findById(long id) {
        return maps.findById(id);
    }

    @Override
    public Optional<DrawnMap> findDraftOf(long liveMapId) {
        return maps.findByDraftOfId(liveMapId);
    }

    @Override
    public DrawnMap save(DrawnMap map) {
        // saveAndFlush: the new @Version is in the answer of the autosave.
        return maps.saveAndFlush(map);
    }

    @Override
    public void saveBasicData(long id, String name, MapType type, Long placeId, Long worldId, Instant updatedAt) {
        maps.updateBasicData(id, name, type, placeId, worldId, updatedAt);
    }

    @Override
    public void savePreviewKey(long id, String previewKey) {
        maps.updatePreviewKey(id, previewKey);
    }

    @Override
    public Optional<DrawnMap> findLiveForPlace(long ownerId, long placeId) {
        // Id first, then the map: the sort must not carry the document.
        return maps.findIdsByPlace(ownerId, placeId, MapStatus.LIVE, MapType.INTERIOR).stream().findFirst().flatMap(maps::findById);
    }

    @Override
    public Optional<DrawnMap> findLiveForWorld(long ownerId, long worldId) {
        return maps.findIdsByWorld(ownerId, worldId, MapStatus.LIVE, MapType.WORLD).stream().findFirst().flatMap(maps::findById);
    }

    @Override
    public List<Long> findIdsOfWorld(long ownerId, long worldId, Collection<Long> placeIds) {
        // "in ()" is no valid SQL: without places a place id that never exists stands in.
        final Collection<Long> places = placeIds.isEmpty() ? List.of(NO_PLACE) : placeIds;
        return maps.findIdsOfWorld(ownerId, worldId, places);
    }

    @Override
    public Optional<DrawnMap> findLiveBySource(long ownerId, long sourceMapId, String sourceElementId) {
        return maps.findIdsBySource(ownerId, sourceMapId, sourceElementId, MapStatus.LIVE).stream().findFirst().flatMap(maps::findById);
    }

    @Override
    public void delete(DrawnMap map) {
        maps.delete(map);
        // The unique key on draft_of_id needs the delete before a later insert in the same transaction.
        maps.flush();
    }
}
