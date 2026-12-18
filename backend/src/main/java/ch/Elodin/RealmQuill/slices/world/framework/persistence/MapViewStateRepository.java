package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.MapViewState;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/** Hidden state per map of the current user (the tenant filter restricts every query to the user). */
@Repository
public interface MapViewStateRepository extends JpaRepository<MapViewState, Long> {

    Optional<MapViewState> findByLocationId(int locationId);

    Optional<MapViewState> findByCampaignId(int campaignId);

    Optional<MapViewState> findByImageId(long imageId);

    Optional<MapViewState> findByDrawnMapId(long drawnMapId);
}
