package ch.Elodin.RealmQuill.slices.mapasset.framework.persistence;

import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetSection;
import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAssetSortOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MapAssetSortOrderRepository extends JpaRepository<MapAssetSortOrder, MapAssetSortOrder.Key> {

    List<MapAssetSortOrder> findByUserId(Long userId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from MapAssetSortOrder o where o.userId = :userId and o.section = :section")
    void deleteSection(@Param("userId") Long userId, @Param("section") AssetSection section);
}
