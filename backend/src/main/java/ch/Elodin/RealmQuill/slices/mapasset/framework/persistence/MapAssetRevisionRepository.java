package ch.Elodin.RealmQuill.slices.mapasset.framework.persistence;

import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAssetRevision;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MapAssetRevisionRepository extends JpaRepository<MapAssetRevision, Long> {

    List<MapAssetRevision> findByAssetIdOrderByNumberAsc(Long assetId);

    Optional<MapAssetRevision> findByAssetIdAndNumber(Long assetId, int number);
}
