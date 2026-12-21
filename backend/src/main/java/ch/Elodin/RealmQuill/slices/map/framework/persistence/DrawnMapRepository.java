package ch.Elodin.RealmQuill.slices.map.framework.persistence;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.DrawnMapHeader;
import ch.Elodin.RealmQuill.slices.map.entity.MapStatus;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface DrawnMapRepository extends JpaRepository<DrawnMap, Long> {

    // Sorted queries never select the document: MySQL sorts whole rows, and a large document does not fit into the
    // sort buffer ("Out of sort memory", error 1038).
    @Query("select new ch.Elodin.RealmQuill.slices.map.entity.DrawnMapHeader(m.id, m.name, m.type, m.status, m.draftOfId, "
            + "m.placeId, m.worldId, m.previewKey, m.updatedAt, m.publishedAt, m.sourceMapId, m.sourceElementId) "
            + "from DrawnMap m where m.ownerId = :ownerId order by m.updatedAt desc")
    List<DrawnMapHeader> findHeadersByOwner(@Param("ownerId") Long ownerId);

    Optional<DrawnMap> findByDraftOfId(Long draftOfId);

    @Query("select m.id from DrawnMap m where m.ownerId = :ownerId and m.placeId = :placeId and m.status = :status "
            + "and m.type <> :excludedType order by m.publishedAt desc")
    List<Long> findIdsByPlace(@Param("ownerId") Long ownerId, @Param("placeId") Long placeId, @Param("status") MapStatus status,
                              @Param("excludedType") MapType excludedType);

    @Query("select m.id from DrawnMap m where m.ownerId = :ownerId and m.worldId = :worldId and m.status = :status "
            + "and m.type = :type order by m.publishedAt desc")
    List<Long> findIdsByWorld(@Param("ownerId") Long ownerId, @Param("worldId") Long worldId, @Param("status") MapStatus status,
                              @Param("type") MapType type);

    /** Every map of the owner that belongs to the world: bound to the world or to one of its places (drafts included). */
    @Query("select m.id from DrawnMap m where m.ownerId = :ownerId and (m.worldId = :worldId or m.placeId in :placeIds)")
    List<Long> findIdsOfWorld(@Param("ownerId") Long ownerId, @Param("worldId") Long worldId,
                              @Param("placeIds") Collection<Long> placeIds);

    @Query("select m.id from DrawnMap m where m.ownerId = :ownerId and m.sourceMapId = :sourceMapId "
            + "and m.sourceElementId = :sourceElementId and m.status = :status order by m.publishedAt desc")
    List<Long> findIdsBySource(@Param("ownerId") Long ownerId, @Param("sourceMapId") Long sourceMapId,
                               @Param("sourceElementId") String sourceElementId, @Param("status") MapStatus status);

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
