package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.entity.MapFilterGroup;
import ch.Elodin.RealmQuill.slices.world.usecase.MapFilterGroupInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapFilterGroupRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.MapFilterGroupDTO;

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

/** Filter groups of the map (per user, for every map). */
@RestController
@RequestMapping("/api/map-filter-groups")
public class MapFilterGroupController {

    private final MapFilterGroupInteractor interactor;

    public MapFilterGroupController(MapFilterGroupInteractor interactor) {
        this.interactor = interactor;
    }

    @GetMapping
    public List<MapFilterGroupDTO> list() {
        return interactor.list().stream().map(MapFilterGroupController::toDto).toList();
    }

    @PostMapping
    public MapFilterGroupDTO create(@RequestBody MapFilterGroupRequest request) {
        return toDto(interactor.create(request));
    }

    @PutMapping("/{groupId}")
    public MapFilterGroupDTO update(@PathVariable int groupId, @RequestBody MapFilterGroupRequest request) {
        return toDto(interactor.update(groupId, request));
    }

    @DeleteMapping("/{groupId}")
    public ResponseEntity<Void> delete(@PathVariable int groupId) {
        interactor.delete(groupId);
        return ResponseEntity.noContent().build();
    }

    private static MapFilterGroupDTO toDto(MapFilterGroup group) {
        return new MapFilterGroupDTO(group.getId(), group.getName(), group.getFlags());
    }
}
