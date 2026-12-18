package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.MapViewState;
import ch.Elodin.RealmQuill.slices.world.framework.persistence.MapViewStateRepository;
import ch.Elodin.RealmQuill.slices.world.usecase.MapViewStateGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;

import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class JpaMapViewStateGateway implements MapViewStateGateway {

    private final MapViewStateRepository repository;

    public JpaMapViewStateGateway(MapViewStateRepository repository) {
        this.repository = repository;
    }

    @Override
    public Optional<MapViewState> findOn(MapScope scope) {
        return switch (scope) {
            case MapScope.Place place -> repository.findByLocationId(place.locationId());
            case MapScope.World world -> repository.findByCampaignId(world.campaignId());
            case MapScope.Floor floor -> repository.findByImageId(floor.imageId());
            case MapScope.DrawnFloor drawnFloor -> repository.findByDrawnMapId(drawnFloor.drawnMapId());
        };
    }

    @Override
    public MapViewState save(MapViewState state) {
        return repository.save(state);
    }
}
