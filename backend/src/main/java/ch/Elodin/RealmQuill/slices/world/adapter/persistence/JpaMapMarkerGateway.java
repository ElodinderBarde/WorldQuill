package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.framework.persistence.MapMarkerRepository;
import ch.Elodin.RealmQuill.slices.world.usecase.MapMarkerGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaMapMarkerGateway extends JpaEntityGateway<MapMarker, Integer> implements MapMarkerGateway {

    private final MapMarkerRepository repository;

    public JpaMapMarkerGateway(MapMarkerRepository repository) {
        super(repository, MapMarker.class);
        this.repository = repository;
    }

    @Override
    public List<MapMarker> findOn(MapScope scope) {
        return switch (scope) {
            case MapScope.Place place -> repository.findByLocation_IdOrderByIdAsc(place.locationId());
            case MapScope.World world -> repository.findByCampaign_IdOrderByIdAsc(world.campaignId());
            case MapScope.Floor floor -> repository.findByImageIdOrderByIdAsc(floor.imageId());
            case MapScope.DrawnFloor drawnFloor -> repository.findByDrawnMapIdOrderByIdAsc(drawnFloor.drawnMapId());
        };
    }
}
