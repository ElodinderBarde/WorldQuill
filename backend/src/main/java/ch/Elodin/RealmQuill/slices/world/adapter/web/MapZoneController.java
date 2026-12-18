package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.entity.MapZone;
import ch.Elodin.RealmQuill.slices.world.usecase.MapZoneInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapZoneRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.MapZoneDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Zones (areas) on the maps: places, world maps and floors of shop interiors. Same paths as the markers. */
@RestController
@RequestMapping("/api")
public class MapZoneController {

    private final MapZoneInteractor interactor;

    public MapZoneController(MapZoneInteractor interactor) {
        this.interactor = interactor;
    }

    @GetMapping("/locations/{locationId}/zones")
    public List<MapZoneDTO> listOnPlace(@PathVariable int locationId) {
        return listOn(new MapScope.Place(locationId));
    }

    @PostMapping("/locations/{locationId}/zones")
    public MapZoneDTO createOnPlace(@PathVariable int locationId, @RequestBody MapZoneRequest request) {
        return toDto(interactor.create(new MapScope.Place(locationId), request));
    }

    @GetMapping("/worlds/{campaignId}/zones")
    public List<MapZoneDTO> listOnWorld(@PathVariable int campaignId) {
        return listOn(new MapScope.World(campaignId));
    }

    @PostMapping("/worlds/{campaignId}/zones")
    public MapZoneDTO createOnWorld(@PathVariable int campaignId, @RequestBody MapZoneRequest request) {
        return toDto(interactor.create(new MapScope.World(campaignId), request));
    }

    @GetMapping("/floors/{imageId}/zones")
    public List<MapZoneDTO> listOnFloor(@PathVariable long imageId) {
        return listOn(new MapScope.Floor(imageId));
    }

    @PostMapping("/floors/{imageId}/zones")
    public MapZoneDTO createOnFloor(@PathVariable long imageId, @RequestBody MapZoneRequest request) {
        return toDto(interactor.create(new MapScope.Floor(imageId), request));
    }

    @GetMapping("/drawn-floors/{mapId}/zones")
    public List<MapZoneDTO> listOnDrawnFloor(@PathVariable long mapId) {
        return listOn(new MapScope.DrawnFloor(mapId));
    }

    @PostMapping("/drawn-floors/{mapId}/zones")
    public MapZoneDTO createOnDrawnFloor(@PathVariable long mapId, @RequestBody MapZoneRequest request) {
        return toDto(interactor.create(new MapScope.DrawnFloor(mapId), request));
    }

    @PutMapping("/zones/{zoneId}")
    public MapZoneDTO update(@PathVariable int zoneId, @RequestBody MapZoneRequest request) {
        return toDto(interactor.update(zoneId, request));
    }

    @DeleteMapping("/zones/{zoneId}")
    public ResponseEntity<Void> delete(@PathVariable int zoneId) {
        interactor.delete(zoneId);
        return ResponseEntity.noContent().build();
    }

    private List<MapZoneDTO> listOn(MapScope scope) {
        return interactor.list(scope).stream().map(MapZoneController::toDto).toList();
    }

    private static MapZoneDTO toDto(MapZone zone) {
        return new MapZoneDTO(zone.getId(), zone.getName(), zone.getColor(), zone.getOpacity(), zone.getPoints(),
                zone.getLayer() == null ? null : zone.getLayer().getId());
    }
}
