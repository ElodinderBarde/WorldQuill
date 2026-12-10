package ch.Elodin.RealmQuill.slices.mapasset.usecase;

import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetSection;
import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAsset;
import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAssetRevision;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** Gateway for unit tests of the asset library. */
public class InMemoryMapAssetGateway implements MapAssetGateway {

    private final Map<Long, MapAsset> assets = new LinkedHashMap<>();
    private final List<MapAssetRevision> revisions = new ArrayList<>();
    private final Map<Long, Map<Long, Integer>> sortOrders = new HashMap<>();
    private long nextId = 1;

    @Override
    public List<MapAsset> findSystemAssets() {
        return assets.values().stream().filter(MapAsset::isSystemAsset).toList();
    }

    @Override
    public List<MapAsset> findVisibleFor(long userId) {
        return assets.values().stream().filter(asset -> asset.isSystemAsset() || Objects.equals(asset.getOwnerId(), userId))
                .toList();
    }

    @Override
    public Optional<MapAsset> findById(long id) {
        return Optional.ofNullable(assets.get(id));
    }

    @Override
    public Optional<MapAsset> findByLogicalKey(String logicalKey) {
        return assets.values().stream().filter(asset -> asset.getLogicalKey().equals(logicalKey)).findFirst();
    }

    @Override
    public MapAsset save(MapAsset asset) {
        if (asset.getId() == null) {
            asset.setId(nextId++);
        }
        assets.put(asset.getId(), asset);
        return asset;
    }

    @Override
    public MapAssetRevision saveRevision(MapAssetRevision revision) {
        revision.setId(nextId++);
        revisions.add(revision);
        return revision;
    }

    @Override
    public List<MapAssetRevision> revisionsOf(long assetId) {
        return revisions.stream().filter(revision -> revision.getAsset().getId() == assetId).toList();
    }

    @Override
    public Optional<MapAssetRevision> revision(long assetId, int number) {
        return revisionsOf(assetId).stream().filter(revision -> revision.getNumber() == number).findFirst();
    }

    @Override
    public void delete(MapAsset asset) {
        assets.remove(asset.getId());
        revisions.removeIf(revision -> revision.getAsset().getId().equals(asset.getId()));
    }

    @Override
    public Map<Long, Integer> sortOrderOf(long userId) {
        return sortOrders.getOrDefault(userId, Map.of());
    }

    @Override
    public void replaceSortOrder(long userId, AssetSection section, List<Long> assetIds) {
        final Map<Long, Integer> order = sortOrders.computeIfAbsent(userId, id -> new HashMap<>());
        order.keySet().removeIf(id -> assets.get(id) != null && assets.get(id).getSection() == section);
        for (int index = 0; index < assetIds.size(); ++index) {
            order.put(assetIds.get(index), index);
        }
    }
}
