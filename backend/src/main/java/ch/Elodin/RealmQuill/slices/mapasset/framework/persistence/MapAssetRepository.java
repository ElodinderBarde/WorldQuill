package ch.Elodin.RealmQuill.slices.mapasset.framework.persistence;

import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAsset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MapAssetRepository extends JpaRepository<MapAsset, Long> {

    // Fetch join: the list needs the current revision of every asset (one query instead of one per asset).
    @Query("select distinct a from MapAsset a left join fetch a.currentRevision "
            + "where a.ownerId is null or a.ownerId = :userId")
    List<MapAsset> findVisibleFor(@Param("userId") Long userId);

    Optional<MapAsset> findByLogicalKey(String logicalKey);

    List<MapAsset> findByOwnerIdIsNull();
}
