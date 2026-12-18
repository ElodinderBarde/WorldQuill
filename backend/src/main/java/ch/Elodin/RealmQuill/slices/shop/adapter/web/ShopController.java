package ch.Elodin.RealmQuill.slices.shop.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.model.request.NotesUpdateDTO;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcMapper;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcQueryInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcReadDTO;
import ch.Elodin.RealmQuill.slices.shop.adapter.mapper.ShopMapper;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopInteractor;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopRemovalInteractor;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopCountsDTO;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpEntity;

import java.util.List;

@RestController
@RequestMapping("/api/shops")
public class ShopController {

    private final ShopInteractor shopInteractor;
    private final ShopRemovalInteractor shopRemovalInteractor;
    private final NpcQueryInteractor npcQueryInteractor;
    private final ShopMapper shopMapper;
    private final NpcMapper npcMapper;

    public ShopController(ShopInteractor shopInteractor, ShopRemovalInteractor shopRemovalInteractor,
                          NpcQueryInteractor npcQueryInteractor, ShopMapper shopMapper, NpcMapper npcMapper) {
        this.shopInteractor = shopInteractor;
        this.shopRemovalInteractor = shopRemovalInteractor;
        this.npcQueryInteractor = npcQueryInteractor;
        this.shopMapper = shopMapper;
        this.npcMapper = npcMapper;
    }

    @GetMapping
    public List<ShopDTO> getAll() {
        return shopMapper.toDTOList(shopInteractor.getAll());
    }

    /** Staff, customers and stock of every shop (table of the shop list), one row per shop. */
    @GetMapping("/counts")
    public List<ShopCountsDTO> getCounts() {
        return shopInteractor.getCounts();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ShopDTO> getById(@PathVariable int id) {
        return ResponseEntity.of(shopInteractor.findById(id).map(shopMapper::toDTO));
    }

    @GetMapping("/by-campaign/{campaignId}")
    public List<ShopDTO> getByCampaign(@PathVariable int campaignId) {
        return shopMapper.toDTOList(shopInteractor.getByCampaign(campaignId));
    }

    @GetMapping("/by-location/{locationId}")
    public List<ShopDTO> getByLocation(@PathVariable int locationId) {
        return shopMapper.toDTOList(shopInteractor.getByLocation(locationId));
    }

    /** Deletes the shop with stock, relations and interior; its NPCs stay. 404 for unknown or foreign shops. */
    @DeleteMapping("/{id}")
    public HttpEntity<Object> deleteShop(@PathVariable int id) {
        return shopRemovalInteractor.removeOne(id) ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }

    /** Ids of chosen shops (bulk delete of the shop list). */
    public record ShopIdsRequest(List<Integer> shopIds) {
    }

    /** Number of shops that an action on many shops changed. */
    public record BulkResult(int count) {
    }

    /** Deletes the chosen shops of the current user; ids of other users are ignored. */
    @PostMapping("/bulk-delete")
    public BulkResult deleteChosen(@RequestBody ShopIdsRequest request) {
        return new BulkResult(shopRemovalInteractor.remove(request.shopIds() == null ? List.of() : request.shopIds()));
    }

    @PutMapping("/{id}/notes")
    public ShopDTO updateNotes(@PathVariable int id, @RequestBody NotesUpdateDTO dto) {
        return shopMapper.toDTO(shopInteractor.updateNotes(id, dto.notes()));
    }

    @GetMapping("/{shopId}/customers")
    public List<NpcReadDTO> getCustomersByShop(@PathVariable int shopId) {
        return npcMapper.toReadDTOs(npcQueryInteractor.getCustomersOfShop(shopId));
    }

    @GetMapping("/{shopId}/employees")
    public List<NpcReadDTO> getEmployeesByShop(@PathVariable int shopId) {
        return npcMapper.toReadDTOs(npcQueryInteractor.getEmployeesOfShop(shopId));
    }

    @PostMapping
    public ResponseEntity<ShopDTO> createShop(@RequestBody ShopDTO dto) {
        try {
            return ResponseEntity.ok(shopMapper.toDTO(shopInteractor.create(dto)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
}
