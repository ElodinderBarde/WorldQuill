package ch.Elodin.RealmQuill.slices.map.adapter.persistence;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.MapStatus;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import ch.Elodin.RealmQuill.slices.map.framework.persistence.DrawnMapRepository;
import ch.Elodin.RealmQuill.slices.map.usecase.DrawnMapGateway;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Component
public class JpaDrawnMapGateway implements DrawnMapGateway {

    private final DrawnMapRepository maps;

    public JpaDrawnMapGateway(DrawnMapRepository maps) {
        this.maps = maps;
    }

    @Override
    public List<DrawnMap> findByOwner(long ownerId) {
        return maps.findByOwnerIdOrderByUpdatedAtDesc(ownerId);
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
        return maps.findFirstByOwnerIdAndPlaceIdAndStatusOrderByPublishedAtDesc(ownerId, placeId, MapStatus.LIVE);
    }

    @Override
    public void delete(DrawnMap map) {
        maps.delete(map);
        // The unique key on draft_of_id needs the delete before a later insert in the same transaction.
        maps.flush();
    }
}
