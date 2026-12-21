package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.DrawnMapHeader;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;

import java.time.Instant;

import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** Gateway for unit tests: keeps maps in memory and counts the version up like @Version. */
public class InMemoryDrawnMapGateway implements DrawnMapGateway {

    private final Map<Long, DrawnMap> maps = new LinkedHashMap<>();
    private long nextId = 1;

    @Override
    public List<DrawnMapHeader> findHeadersByOwner(long ownerId) {
        return ownMaps(ownerId).stream().map(DrawnMapHeader::of).toList();
    }

    private List<DrawnMap> ownMaps(long ownerId) {
        return maps.values().stream().filter(map -> map.getOwnerId() == ownerId)
                .sorted(Comparator.comparing(DrawnMap::getUpdatedAt).reversed()).toList();
    }

    @Override
    public Optional<DrawnMap> findById(long id) {
        return Optional.ofNullable(maps.get(id));
    }

    @Override
    public Optional<DrawnMap> findDraftOf(long liveMapId) {
        return maps.values().stream().filter(map -> Objects.equals(map.getDraftOfId(), liveMapId)).findFirst();
    }

    @Override
    public DrawnMap save(DrawnMap map) {
        if (map.getId() == null) {
            map.setId(nextId++);
            map.setVersion(0L);
        } else {
            map.setVersion(map.getVersion() + 1);
        }
        maps.put(map.getId(), map);
        return map;
    }

    @Override
    public void saveBasicData(long id, String name, MapType type, Long placeId, Long worldId, Instant updatedAt) {
        final DrawnMap map = maps.get(id);
        map.setName(name);
        map.setType(type);
        map.setPlaceId(placeId);
        map.setWorldId(worldId);
        map.setUpdatedAt(updatedAt);
    }

    @Override
    public void savePreviewKey(long id, String previewKey) {
        maps.get(id).setPreviewKey(previewKey);
    }

    @Override
    public void delete(DrawnMap map) {
        maps.remove(map.getId());
    }

    public int size() {
        return maps.size();
    }

    @Override
    public Optional<DrawnMap> findLiveForPlace(long ownerId, long placeId) {
        return ownMaps(ownerId).stream()
                .filter(map -> !map.isDraft() && java.util.Objects.equals(map.getPlaceId(), placeId) && map.getType() != MapType.INTERIOR)
                .max(java.util.Comparator.comparing(DrawnMap::getPublishedAt));
    }

    @Override
    public Optional<DrawnMap> findLiveForWorld(long ownerId, long worldId) {
        return ownMaps(ownerId).stream()
                .filter(map -> !map.isDraft() && Objects.equals(map.getWorldId(), worldId) && map.getType() == MapType.WORLD)
                .max(Comparator.comparing(DrawnMap::getPublishedAt));
    }

    @Override
    public List<Long> findIdsOfWorld(long ownerId, long worldId, Collection<Long> placeIds) {
        return ownMaps(ownerId).stream()
                .filter(map -> Objects.equals(map.getWorldId(), worldId) || (map.getPlaceId() != null && placeIds.contains(map.getPlaceId())))
                .map(DrawnMap::getId).toList();
    }

    @Override
    public Optional<DrawnMap> findLiveBySource(long ownerId, long sourceMapId, String sourceElementId) {
        return ownMaps(ownerId).stream()
                .filter(map -> !map.isDraft() && Objects.equals(map.getSourceMapId(), sourceMapId)
                        && Objects.equals(map.getSourceElementId(), sourceElementId))
                .max(Comparator.comparing(DrawnMap::getPublishedAt));
    }
}
