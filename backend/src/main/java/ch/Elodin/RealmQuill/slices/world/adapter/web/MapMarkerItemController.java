package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.usecase.MapMarkerItemInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapMarkerItemRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.MapMarkerItemDTO;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Items at markers: GET ?markerId= (the marker) or ?itemId= (where the item lies), POST, DELETE. */
@RestController
@RequestMapping("/api/map-marker-items")
public class MapMarkerItemController {

    private final MapMarkerItemInteractor interactor;

    public MapMarkerItemController(MapMarkerItemInteractor interactor) {
        this.interactor = interactor;
    }

    @GetMapping(params = "markerId")
    public List<MapMarkerItemDTO> ofMarker(@RequestParam int markerId) {
        return interactor.ofMarker(markerId);
    }

    @GetMapping(params = "itemId")
    public List<MapMarkerItemDTO> ofItem(@RequestParam int itemId) {
        return interactor.ofItem(itemId);
    }

    @PostMapping
    public MapMarkerItemDTO add(@RequestBody MapMarkerItemRequest request) {
        return interactor.add(request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remove(@PathVariable int id) {
        interactor.remove(id);
        return ResponseEntity.noContent().build();
    }
}
