package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.MapZone;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MapZoneRepository extends JpaRepository<MapZone, Integer> {

    List<MapZone> findByLocation_IdOrderByIdAsc(int locationId);

    List<MapZone> findByCampaign_IdOrderByIdAsc(int campaignId);

    List<MapZone> findByImageIdOrderByIdAsc(long imageId);

    List<MapZone> findByDrawnMapIdOrderByIdAsc(long drawnMapId);
}
