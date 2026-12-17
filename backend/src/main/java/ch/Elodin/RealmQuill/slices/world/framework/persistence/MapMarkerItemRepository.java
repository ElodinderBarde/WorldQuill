package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.MapMarkerItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MapMarkerItemRepository extends JpaRepository<MapMarkerItem, Integer> {

    List<MapMarkerItem> findByMarkerIdOrderByIdAsc(int markerId);

    List<MapMarkerItem> findByItemIdOrderByIdAsc(int itemId);
}
