package ch.Elodin.RealmQuill.slices.world.adapter.mapper;

import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.CityDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.LocationDTO;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class LocationMapper {

    public LocationDTO toLocationDTO(Location location) {
        return new LocationDTO(
                location.getId(),
                location.getCity() != null ? location.getCity().getCityName() : null,
                location.getVillage() != null ? location.getVillage().getName() : null,
                location.getLocationName(),
                location.getLocationMap(),
                location.getSite() != null ? location.getSite().getName() : null,
                location.getFaction() != null ? location.getFaction().getId() : null,
                location.getFaction() != null ? location.getFaction().getName() : null,
                location.getCity() != null ? location.getCity().getId() : null,
                location.getVillage() != null ? location.getVillage().getId() : null,
                location.getSite() != null ? location.getSite().getId() : null,
                location.getBattlemap() != null ? location.getBattlemap().getName() : null,
                location.getBattlemap() != null ? location.getBattlemap().getId() : null,
                location.getParentLocation() != null ? location.getParentLocation().getId() : null,
                location.getParentLocation() != null ? location.getParentLocation().toString() : null,
                location.getSite() != null && location.getSite().getSiteType() != null ? location.getSite().getSiteType().name() : null);
    }

    public List<LocationDTO> toLocationDTOs(List<Location> locations) {
        return locations.stream().map(this::toLocationDTO).toList();
    }

    public CityDTO toCityDTO(Location cityLocation) {
        return new CityDTO(cityLocation.getId(), cityLocation.getCity().getCityName());
    }
}
