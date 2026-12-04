package ch.Elodin.RealmQuill.slices.item.adapter.web;

import ch.Elodin.RealmQuill.slices.catalog.usecase.model.HiddenRequest;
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

    /** Without the items that the user has hidden. withHidden=true (board): all items, each with the mark "hidden". */
    @GetMapping
    public List<ItemDTO> getAllItems(@RequestParam(defaultValue = "false") boolean withHidden) {
        if (withHidden) {
            return itemMapper.toDTOs(itemInteractor.getCatalog());
        }
        return itemMapper.toDTOs(itemInteractor.getAll());
    }

    @PutMapping("/{id}/hidden")
    public ItemDTO setHidden(@PathVariable int id, @RequestBody HiddenRequest request) {
        return itemMapper.withHidden(itemInteractor.setHidden(id, request.hidden()), request.hidden());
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
