package ch.Elodin.RealmQuill.slices.player.adapter.web;

import ch.Elodin.RealmQuill.slices.player.usecase.InventoryInteractor;
import ch.Elodin.RealmQuill.slices.player.usecase.model.InventoryItemDTO;
import ch.Elodin.RealmQuill.slices.player.usecase.model.InventoryRequest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** Inventories of player characters and parties. */
@RestController
@RequestMapping("/api/inventory-items")
public class InventoryController {

    private final InventoryInteractor inventoryInteractor;

    public InventoryController(InventoryInteractor inventoryInteractor) {
        this.inventoryInteractor = inventoryInteractor;
    }

    /** Exactly one of playerCharacterId and partyId. */
    @GetMapping
    public List<InventoryItemDTO> list(@RequestParam(required = false) Long playerCharacterId,
                                       @RequestParam(required = false) Long partyId) {
        if ((playerCharacterId == null) == (partyId == null)) {
            throw new IllegalArgumentException("Genau einer der Parameter playerCharacterId und partyId.");
        }
        return playerCharacterId != null ? inventoryInteractor.ofCharacter(playerCharacterId) : inventoryInteractor.ofParty(partyId);
    }

    @PostMapping
    public InventoryItemDTO add(@RequestBody InventoryRequest request) {
        return inventoryInteractor.add(request);
    }

    /** Body {"quantity": n}; 0 removes the entry (204). */
    @PutMapping("/{id}/quantity")
    public ResponseEntity<InventoryItemDTO> changeQuantity(@PathVariable long id, @RequestBody Map<String, Integer> request) {
        final Integer quantity = request.get("quantity");
        if (quantity == null) {
            throw new IllegalArgumentException("Menge fehlt.");
        }
        return inventoryInteractor.changeQuantity(id, quantity)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    /**
     * Body {"playerCharacterId": ..} or {"partyId": ..}, optional "quantity": gives the entry or a part of the stack
     * to another holder.
     */
    @PutMapping("/{id}/holder")
    public InventoryItemDTO move(@PathVariable long id, @RequestBody Map<String, Long> request) {
        final Long quantity = request.get("quantity");
        return inventoryInteractor.move(id, request.get("playerCharacterId"), request.get("partyId"),
                quantity == null ? null : Math.toIntExact(quantity));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        inventoryInteractor.delete(id);
        return ResponseEntity.noContent().build();
    }
}
