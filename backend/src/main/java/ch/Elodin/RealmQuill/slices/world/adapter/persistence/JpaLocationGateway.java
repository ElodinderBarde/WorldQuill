package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.framework.persistence.LocationRepository;
import ch.Elodin.RealmQuill.slices.world.usecase.LocationGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaLocationGateway extends JpaEntityGateway<Location, Integer> implements LocationGateway {

    private final LocationRepository repository;

    public JpaLocationGateway(LocationRepository repository) {
        super(repository, Location.class);
        this.repository = repository;
    }

    @Override
    public List<Location> findByCampaignId(int campaignId) {
        return repository.findByCampaignId(campaignId);
    }
}
