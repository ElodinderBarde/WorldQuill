package ch.Elodin.RealmQuill.slices.mapasset.adapter.persistence;

import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetSection;
import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAsset;
import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAssetRevision;
import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAssetSortOrder;
import ch.Elodin.RealmQuill.slices.mapasset.framework.persistence.MapAssetRepository;
import ch.Elodin.RealmQuill.slices.mapasset.framework.persistence.MapAssetRevisionRepository;
import ch.Elodin.RealmQuill.slices.mapasset.framework.persistence.MapAssetSortOrderRepository;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.MapAssetGateway;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Component
public class JpaMapAssetGateway implements MapAssetGateway {

    private final MapAssetRepository assets;
    private final MapAssetRevisionRepository revisions;
    private final MapAssetSortOrderRepository sortOrders;

    public JpaMapAssetGateway(MapAssetRepository assets, MapAssetRevisionRepository revisions,
                              MapAssetSortOrderRepository sortOrders) {
        this.assets = assets;
        this.revisions = revisions;
        this.sortOrders = sortOrders;
    }

    @Override
    public List<MapAsset> findVisibleFor(long userId) {
        return assets.findVisibleFor(userId);
    }

    @Override
    public List<MapAsset> findSystemAssets() {
        return assets.findByOwnerIdIsNull();
    }

    @Override
    public Optional<MapAsset> findById(long id) {
        return assets.findById(id);
    }

    @Override
    public Optional<MapAsset> findByLogicalKey(String logicalKey) {
        return assets.findByLogicalKey(logicalKey);
    }

    @Override
    public MapAsset save(MapAsset asset) {
        return assets.save(asset);
    }

    @Override
    public MapAssetRevision saveRevision(MapAssetRevision revision) {
        return revisions.save(revision);
    }

    @Override
    public List<MapAssetRevision> revisionsOf(long assetId) {
        return revisions.findByAssetIdOrderByNumberAsc(assetId);
    }

    @Override
    public Optional<MapAssetRevision> revision(long assetId, int number) {
        return revisions.findByAssetIdAndNumber(assetId, number);
    }

    @Override
    public void delete(MapAsset asset) {
        assets.delete(asset);
    }

    @Override
    public Map<Long, Integer> sortOrderOf(long userId) {
        return sortOrders.findByUserId(userId).stream()
                .collect(Collectors.toMap(MapAssetSortOrder::getAssetId, MapAssetSortOrder::getSortIndex));
    }

    @Override
    public void replaceSortOrder(long userId, AssetSection section, List<Long> assetIds) {
        sortOrders.deleteSection(userId, section);
        sortOrders.saveAll(IntStream.range(0, assetIds.size())
                .mapToObj(index -> new MapAssetSortOrder(userId, assetIds.get(index), section, index))
                .toList());
    }
}
