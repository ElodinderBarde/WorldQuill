package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.usecase.MapViewStateInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapViewStateRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.MapViewStateDTO;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** What the user hides on one map (layers, sub-groups, markers, zones). Same map paths as the markers. */
@RestController
@RequestMapping("/api")
public class MapViewStateController {

    private final MapViewStateInteractor interactor;

    public MapViewStateController(MapViewStateInteractor interactor) {
        this.interactor = interactor;
    }

    @GetMapping("/locations/{locationId}/view-state")
    public MapViewStateDTO getOnPlace(@PathVariable int locationId) {
        return interactor.get(new MapScope.Place(locationId));
    }

    @PutMapping("/locations/{locationId}/view-state")
    public MapViewStateDTO saveOnPlace(@PathVariable int locationId, @RequestBody MapViewStateRequest request) {
        return interactor.save(new MapScope.Place(locationId), request);
    }

    @GetMapping("/worlds/{campaignId}/view-state")
    public MapViewStateDTO getOnWorld(@PathVariable int campaignId) {
        return interactor.get(new MapScope.World(campaignId));
    }

    @PutMapping("/worlds/{campaignId}/view-state")
    public MapViewStateDTO saveOnWorld(@PathVariable int campaignId, @RequestBody MapViewStateRequest request) {
        return interactor.save(new MapScope.World(campaignId), request);
    }

    @GetMapping("/floors/{imageId}/view-state")
    public MapViewStateDTO getOnFloor(@PathVariable long imageId) {
        return interactor.get(new MapScope.Floor(imageId));
    }

    @PutMapping("/floors/{imageId}/view-state")
    public MapViewStateDTO saveOnFloor(@PathVariable long imageId, @RequestBody MapViewStateRequest request) {
        return interactor.save(new MapScope.Floor(imageId), request);
    }

    @GetMapping("/drawn-floors/{mapId}/view-state")
    public MapViewStateDTO getOnDrawnFloor(@PathVariable long mapId) {
        return interactor.get(new MapScope.DrawnFloor(mapId));
    }

    @PutMapping("/drawn-floors/{mapId}/view-state")
    public MapViewStateDTO saveOnDrawnFloor(@PathVariable long mapId, @RequestBody MapViewStateRequest request) {
        return interactor.save(new MapScope.DrawnFloor(mapId), request);
    }
}
