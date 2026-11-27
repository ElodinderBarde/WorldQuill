package ch.Elodin.RealmQuill.slices.shop.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.model.request.NotesUpdateDTO;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcMapper;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcQueryInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcReadDTO;
import ch.Elodin.RealmQuill.slices.shop.adapter.mapper.ShopMapper;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopInteractor;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpEntity;

import java.util.List;

@RestController
@RequestMapping("/api/shops")
public class ShopController {

    private final ShopInteractor shopInteractor;
    private final NpcQueryInteractor npcQueryInteractor;
    private final ShopMapper shopMapper;
    private final NpcMapper npcMapper;

    public ShopController(ShopInteractor shopInteractor, NpcQueryInteractor npcQueryInteractor,
                          ShopMapper shopMapper, NpcMapper npcMapper) {
        this.shopInteractor = shopInteractor;
        this.npcQueryInteractor = npcQueryInteractor;
        this.shopMapper = shopMapper;
        this.npcMapper = npcMapper;
    }

    @GetMapping
    public List<ShopDTO> getAll() {
        return shopMapper.toDTOList(shopInteractor.getAll());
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

    @DeleteMapping("/{id}")
    public HttpEntity<Object> deleteShop(@PathVariable Integer id) {
        return shopInteractor.delete(id)
                .map(deleted -> ResponseEntity.ok().build())
                .orElse(ResponseEntity.notFound().build());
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
