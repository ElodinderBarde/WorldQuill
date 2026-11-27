package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LocationInteractor {

    private final LocationGateway locationGateway;

    public LocationInteractor(LocationGateway locationGateway) {
        this.locationGateway = locationGateway;
    }

    public List<Location> getAll() {
        return locationGateway.findAll();
    }

    public List<Location> getCityLocations() {
        return locationGateway.findAll().stream().filter(location -> location.getCity() != null).toList();
    }

    public List<Location> getByCampaign(int campaignId) {
        return locationGateway.findByCampaignId(campaignId);
    }
}
