package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.entity.MapLayer;
import ch.Elodin.RealmQuill.slices.world.usecase.MapLayerInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapLayerRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.MapLayerDTO;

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

/** Layers of the map (per user, for every map). */
@RestController
@RequestMapping("/api/map-layers")
public class MapLayerController {

    private final MapLayerInteractor interactor;

    public MapLayerController(MapLayerInteractor interactor) {
        this.interactor = interactor;
    }

    @GetMapping
    public List<MapLayerDTO> list() {
        return interactor.list().stream().map(MapLayerController::toDto).toList();
    }

    @PostMapping
    public MapLayerDTO create(@RequestBody MapLayerRequest request) {
        return toDto(interactor.create(request));
    }

    @PutMapping("/{layerId}")
    public MapLayerDTO update(@PathVariable int layerId, @RequestBody MapLayerRequest request) {
        return toDto(interactor.update(layerId, request));
    }

    @DeleteMapping("/{layerId}")
    public ResponseEntity<Void> delete(@PathVariable int layerId) {
        interactor.delete(layerId);
        return ResponseEntity.noContent().build();
    }

    private static MapLayerDTO toDto(MapLayer layer) {
        return new MapLayerDTO(layer.getId(), layer.getName(), layer.isHiddenByDefault());
    }
}
