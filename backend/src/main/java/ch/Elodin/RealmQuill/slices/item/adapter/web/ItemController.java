package ch.Elodin.RealmQuill.slices.item.adapter.web;

import ch.Elodin.RealmQuill.slices.item.adapter.mapper.ItemMapper;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemInteractor;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemInteractor itemInteractor;
    private final ItemMapper itemMapper;

    public ItemController(ItemInteractor itemInteractor, ItemMapper itemMapper) {
        this.itemInteractor = itemInteractor;
        this.itemMapper = itemMapper;
    }

    @GetMapping("/resources")
    public List<String> getAllResources() {
        return itemInteractor.getAllResources();
    }

    @GetMapping
    public List<ItemDTO> getAllItems() {
        return itemMapper.toDTOs(itemInteractor.getAll());
    }

    @PostMapping
    public ItemDTO createItem(@RequestBody ItemDTO dto) {
        return itemMapper.toDTO(itemInteractor.create(dto));
    }

    @GetMapping("/rarities")
    public List<String> getAllRarities() {
        return itemInteractor.getAllRarities();
    }

    @GetMapping("/types")
    public List<String> getAllTypes() {
        return itemInteractor.getAllTypes();
    }
}
