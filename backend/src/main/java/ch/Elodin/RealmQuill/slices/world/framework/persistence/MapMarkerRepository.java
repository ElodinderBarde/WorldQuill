package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MapMarkerRepository extends JpaRepository<MapMarker, Integer> {

    List<MapMarker> findByLocation_IdOrderByIdAsc(int locationId);

    List<MapMarker> findByCampaign_IdOrderByIdAsc(int campaignId);

    List<MapMarker> findByImageIdOrderByIdAsc(long imageId);

    List<MapMarker> findByDrawnMapIdOrderByIdAsc(long drawnMapId);
}
