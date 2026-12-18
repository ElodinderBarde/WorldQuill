package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.usecase.MapMarkerInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapMarkerRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.MapMarkerDTO;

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

/** Markers on the maps: places, world maps, floors and drawn floors of shop interiors (home page, map view). */
@RestController
@RequestMapping("/api")
public class MapMarkerController {

    /** Body of PUT .../note: the Markdown text of the note. */
    public record MarkerNoteRequest(String notes) {
    }

    private final MapMarkerInteractor interactor;

    public MapMarkerController(MapMarkerInteractor interactor) {
        this.interactor = interactor;
    }

    @GetMapping("/locations/{locationId}/markers")
    public List<MapMarkerDTO> list(@PathVariable int locationId) {
        return listOn(new MapScope.Place(locationId));
    }

    @PostMapping("/locations/{locationId}/markers")
    public MapMarkerDTO create(@PathVariable int locationId, @RequestBody MapMarkerRequest request) {
        return toDto(interactor.create(new MapScope.Place(locationId), request));
    }

    /** World map of a world (campaign). */
    @GetMapping("/worlds/{campaignId}/markers")
    public List<MapMarkerDTO> listOnWorld(@PathVariable int campaignId) {
        return listOn(new MapScope.World(campaignId));
    }

    @PostMapping("/worlds/{campaignId}/markers")
    public MapMarkerDTO createOnWorld(@PathVariable int campaignId, @RequestBody MapMarkerRequest request) {
        return toDto(interactor.create(new MapScope.World(campaignId), request));
    }

    /** One floor of a shop interior (gallery image). */
    @GetMapping("/floors/{imageId}/markers")
    public List<MapMarkerDTO> listOnFloor(@PathVariable long imageId) {
        return listOn(new MapScope.Floor(imageId));
    }

    @PostMapping("/floors/{imageId}/markers")
    public MapMarkerDTO createOnFloor(@PathVariable long imageId, @RequestBody MapMarkerRequest request) {
        return toDto(interactor.create(new MapScope.Floor(imageId), request));
    }

    /** Drawn floor of a shop interior ("Erdgeschoss (Karte)"): the live interior map of the Map Maker. */
    @GetMapping("/drawn-floors/{mapId}/markers")
    public List<MapMarkerDTO> listOnDrawnFloor(@PathVariable long mapId) {
        return listOn(new MapScope.DrawnFloor(mapId));
    }

    @PostMapping("/drawn-floors/{mapId}/markers")
    public MapMarkerDTO createOnDrawnFloor(@PathVariable long mapId, @RequestBody MapMarkerRequest request) {
        return toDto(interactor.create(new MapScope.DrawnFloor(mapId), request));
    }

    private List<MapMarkerDTO> listOn(MapScope scope) {
        return interactor.list(scope).stream().map(MapMarkerController::toDto).toList();
    }

    @PutMapping("/markers/{markerId}")
    public MapMarkerDTO update(@PathVariable int markerId, @RequestBody MapMarkerRequest request) {
        return toDto(interactor.update(markerId, request));
    }

    @PutMapping("/markers/{markerId}/note")
    public MapMarkerDTO saveNote(@PathVariable int markerId, @RequestBody MarkerNoteRequest request) {
        return toDto(interactor.saveNote(markerId, request.notes()));
    }

    @DeleteMapping("/markers/{markerId}")
    public ResponseEntity<Void> delete(@PathVariable int markerId) {
        interactor.delete(markerId);
        return ResponseEntity.noContent().build();
    }

    static MapMarkerDTO toDto(MapMarker marker) {
        return new MapMarkerDTO(marker.getId(), marker.getX(), marker.getY(), marker.getLabel(), marker.getFlag(), marker.getColor(),
                marker.getShop() == null ? null : marker.getShop().getShopId(),
                marker.getShop() == null ? null : marker.getShop().getName(),
                marker.getNpc() == null ? null : marker.getNpc().getNpc_ID(),
                marker.getNpc() == null ? null : marker.getNpc().displayName(),
                marker.getClan() == null ? null : marker.getClan().getId(),
                marker.getClan() == null ? null : marker.getClan().getClan(),
                marker.getLinkedLocation() == null ? null : marker.getLinkedLocation().getId(),
                marker.getLinkedLocation() == null ? null : marker.getLinkedLocation().getLocationName(),
                marker.shownNoteOwner().getNoteId(), marker.shownNotes(), marker.getNoteSource().name(),
                marker.getLayer() == null ? null : marker.getLayer().getId(), marker.getLevel());
    }
}
