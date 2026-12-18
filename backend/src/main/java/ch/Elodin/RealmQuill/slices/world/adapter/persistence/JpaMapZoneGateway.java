package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.MapZone;
import ch.Elodin.RealmQuill.slices.world.framework.persistence.MapZoneRepository;
import ch.Elodin.RealmQuill.slices.world.usecase.MapZoneGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaMapZoneGateway extends JpaEntityGateway<MapZone, Integer> implements MapZoneGateway {

    private final MapZoneRepository repository;

    public JpaMapZoneGateway(MapZoneRepository repository) {
        super(repository, MapZone.class);
        this.repository = repository;
    }

    @Override
    public List<MapZone> findOn(MapScope scope) {
        return switch (scope) {
            case MapScope.Place place -> repository.findByLocation_IdOrderByIdAsc(place.locationId());
            case MapScope.World world -> repository.findByCampaign_IdOrderByIdAsc(world.campaignId());
            case MapScope.Floor floor -> repository.findByImageIdOrderByIdAsc(floor.imageId());
            case MapScope.DrawnFloor drawnFloor -> repository.findByDrawnMapIdOrderByIdAsc(drawnFloor.drawnMapId());
        };
    }
}
