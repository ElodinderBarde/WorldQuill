package ch.Elodin.RealmQuill.slices.shop.adapter.web;

import ch.Elodin.RealmQuill.slices.shop.usecase.ShopPositionInteractor;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.request.ShopPositionNameRequest;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopPositionDTO;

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

/**
 * Positions of shop employees (docs/API.md, section Shops): global positions and the own ones of the user.
 * The global positions change on the admin page (/api/admin/job-positions).
 */
@RestController
@RequestMapping("/api/shop-employees")
public class ShopEmployeeController {

    private final ShopPositionInteractor positions;

    public ShopEmployeeController(ShopPositionInteractor positions) {
        this.positions = positions;
    }

    @GetMapping
    public List<ShopPositionDTO> list() {
        return positions.visiblePositions();
    }

    /** New own position. 409: the user sees a position with this name already. */
    @PostMapping
    public ShopPositionDTO create(@RequestBody ShopPositionNameRequest request) {
        return positions.createOwn(request);
    }

    /** 403: global position or position of another user. */
    @PutMapping("/{id}")
    public ShopPositionDTO rename(@PathVariable int id, @RequestBody ShopPositionNameRequest request) {
        return positions.renameOwn(id, request);
    }

    /** 409: an NPC has the position. */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable int id) {
        positions.deleteOwn(id);
        return ResponseEntity.noContent().build();
    }
}
