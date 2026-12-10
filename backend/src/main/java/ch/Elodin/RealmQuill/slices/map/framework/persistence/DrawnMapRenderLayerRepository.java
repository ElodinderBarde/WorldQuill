package ch.Elodin.RealmQuill.slices.map.framework.persistence;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMapRenderLayer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface DrawnMapRenderLayerRepository extends JpaRepository<DrawnMapRenderLayer, Long> {

    List<DrawnMapRenderLayer> findByMapIdOrderBySortOrder(Long mapId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from DrawnMapRenderLayer l where l.mapId = :mapId")
    void deleteByMapId(@Param("mapId") Long mapId);

    @Query("select distinct l.mapId from DrawnMapRenderLayer l where l.mapId in :mapIds")
    List<Long> findMapIdsWithLayers(@Param("mapIds") Collection<Long> mapIds);
}
