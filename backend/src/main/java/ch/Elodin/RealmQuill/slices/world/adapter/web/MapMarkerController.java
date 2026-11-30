package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.usecase.MapMarkerInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapMarkerRequest;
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

/** Markers on the map of a location (home page, map view). */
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
        return interactor.list(locationId).stream().map(MapMarkerController::toDto).toList();
    }

    @PostMapping("/locations/{locationId}/markers")
    public MapMarkerDTO create(@PathVariable int locationId, @RequestBody MapMarkerRequest request) {
        return toDto(interactor.create(locationId, request));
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
        return new MapMarkerDTO(marker.getId(), marker.getX(), marker.getY(), marker.getLabel(), marker.getFlag(),
                marker.getShop() == null ? null : marker.getShop().getShopId(),
                marker.getShop() == null ? null : marker.getShop().getName(),
                marker.getNpc() == null ? null : marker.getNpc().getNpc_ID(),
                marker.getNpc() == null ? null : marker.getNpc().displayName(),
                marker.shownNoteOwner().getNoteId(), marker.shownNotes(), marker.getNoteSource().name());
    }
}
