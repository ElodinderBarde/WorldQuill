package ch.Elodin.RealmQuill.slices.mapasset.usecase;

import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetSection;
import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAsset;
import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAssetRevision;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Persistence of the asset library. */
public interface MapAssetGateway {

    /** System assets and the assets of the user, each with its current revision. */
    List<MapAsset> findVisibleFor(long userId);

    Optional<MapAsset> findById(long id);

    Optional<MapAsset> findByLogicalKey(String logicalKey);

    /** All shipped assets, retired ones included. */
    List<MapAsset> findSystemAssets();

    MapAsset save(MapAsset asset);

    MapAssetRevision saveRevision(MapAssetRevision revision);

    List<MapAssetRevision> revisionsOf(long assetId);

    Optional<MapAssetRevision> revision(long assetId, int number);

    void delete(MapAsset asset);

    /** Asset id -> place in the library of the user. */
    Map<Long, Integer> sortOrderOf(long userId);

    /** Replaces the order of one section for the user. */
    void replaceSortOrder(long userId, AssetSection section, List<Long> assetIds);
}
