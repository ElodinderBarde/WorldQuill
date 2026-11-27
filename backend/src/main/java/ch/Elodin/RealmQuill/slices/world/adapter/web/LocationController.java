package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.adapter.mapper.LocationMapper;
import ch.Elodin.RealmQuill.slices.world.usecase.LocationInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.CityDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.LocationDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/locations")
public class LocationController {

    private final LocationInteractor locationInteractor;
    private final LocationMapper locationMapper;

    public LocationController(LocationInteractor locationInteractor, LocationMapper locationMapper) {
        this.locationInteractor = locationInteractor;
        this.locationMapper = locationMapper;
    }

    @GetMapping
    public List<LocationDTO> getAllLocations() {
        return locationMapper.toLocationDTOs(locationInteractor.getAll());
    }

    @GetMapping("/cities")
    public List<CityDTO> getCities() {
        return locationInteractor.getCityLocations().stream().map(locationMapper::toCityDTO).toList();
    }

    @GetMapping("/by-campaign/{campaignId}")
    public List<LocationDTO> getByCampaign(@PathVariable("campaignId") int campaignId) {
        return locationMapper.toLocationDTOs(locationInteractor.getByCampaign(campaignId));
    }
}
