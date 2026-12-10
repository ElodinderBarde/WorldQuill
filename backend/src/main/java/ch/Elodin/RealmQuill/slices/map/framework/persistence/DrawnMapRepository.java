package ch.Elodin.RealmQuill.slices.map.framework.persistence;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.MapStatus;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface DrawnMapRepository extends JpaRepository<DrawnMap, Long> {

    List<DrawnMap> findByOwnerIdOrderByUpdatedAtDesc(Long ownerId);

    Optional<DrawnMap> findByDraftOfId(Long draftOfId);

    Optional<DrawnMap> findFirstByOwnerIdAndPlaceIdAndStatusOrderByPublishedAtDesc(Long ownerId, Long placeId, MapStatus status);

    // Bulk updates skip @Version on purpose: the version guards only the document (see DrawnMapGateway).
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update DrawnMap m set m.name = :name, m.type = :type, m.placeId = :placeId, m.worldId = :worldId, "
            + "m.updatedAt = :updatedAt where m.id = :id")
    void updateBasicData(@Param("id") long id, @Param("name") String name, @Param("type") MapType type,
                         @Param("placeId") Long placeId, @Param("worldId") Long worldId,
                         @Param("updatedAt") Instant updatedAt);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update DrawnMap m set m.previewKey = :previewKey where m.id = :id")
    void updatePreviewKey(@Param("id") long id, @Param("previewKey") String previewKey);
}
