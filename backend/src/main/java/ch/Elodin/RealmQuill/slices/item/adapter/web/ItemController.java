package ch.Elodin.RealmQuill.slices.item.adapter.web;

import ch.Elodin.RealmQuill.slices.catalog.usecase.model.HiddenRequest;
import ch.Elodin.RealmQuill.slices.item.adapter.mapper.ItemMapper;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemCustomInteractor;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemInteractor;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemPriceInteractor;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemView;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemInteractor itemInteractor;
    private final ItemPriceInteractor itemPrices;
    private final ItemCustomInteractor itemCustoms;
    private final ItemMapper itemMapper;

    public ItemController(ItemInteractor itemInteractor, ItemPriceInteractor itemPrices,
                          ItemCustomInteractor itemCustoms, ItemMapper itemMapper) {
        this.itemInteractor = itemInteractor;
        this.itemPrices = itemPrices;
        this.itemCustoms = itemCustoms;
        this.itemMapper = itemMapper;
    }

    private ItemView view() {
        return itemCustoms.viewWith(itemPrices.ownPrices());
    }

    @GetMapping("/resources")
    public List<String> getAllResources() {
        return itemInteractor.getAllResources();
    }

    /** Without the items that the user has hidden. withHidden=true (board): all items, each with the mark "hidden". */
    @GetMapping
    public List<ItemDTO> getAllItems(@RequestParam(defaultValue = "false") boolean withHidden) {
        if (withHidden) {
            return itemMapper.toDTOs(itemInteractor.getCatalog(), view());
        }
        return itemMapper.toDTOs(itemInteractor.getAll(), view());
    }

    @PutMapping("/{id}/hidden")
    public ItemDTO setHidden(@PathVariable int id, @RequestBody HiddenRequest request) {
        return itemMapper.withHidden(itemInteractor.setHidden(id, request.hidden()), request.hidden(), view());
    }

    /** Own name and rarity of the current user. Body {"name": "...", "rarity": "rare"}; empty: catalog value. */
    @PutMapping("/{id}/custom")
    public ItemDTO customize(@PathVariable int id, @RequestBody CustomRequest request) {
        return itemMapper.toDTO(itemCustoms.customize(id, request.name(), request.rarity()), view());
    }

    /** Removes own name and rarity of the current user: the catalog values apply again. The note stays. */
    @DeleteMapping("/{id}/custom")
    public ItemDTO resetCustom(@PathVariable int id) {
        return itemMapper.toDTO(itemCustoms.reset(id), view());
    }

    /** Private note of the current user. Body {"note": "..."}; empty removes it. */
    @PutMapping("/{id}/note")
    public ItemDTO changeNote(@PathVariable int id, @RequestBody NoteRequest request) {
        return itemMapper.toDTO(itemCustoms.changeNote(id, request.note()), view());
    }

    /** Body of PUT /{id}/custom. */
    public record CustomRequest(String name, String rarity) {
    }

    /** Body of PUT /{id}/note. */
    public record NoteRequest(String note) {
    }

    /** Own price of the current user. Body {"priceCopper": 250}. The answer does not know the mark "hidden". */
    @PutMapping("/{id}/price")
    public ItemDTO setOwnPrice(@PathVariable int id, @RequestBody PriceRequest request) {
        final Item item = itemPrices.setOwnPrice(id, request.priceCopper());
        return itemMapper.toDTO(item, view());
    }

    /** Removes the own price of the current user: the catalog price applies again. */
    @DeleteMapping("/{id}/price")
    public ItemDTO resetOwnPrice(@PathVariable int id) {
        final Item item = itemPrices.resetOwnPrice(id);
        return itemMapper.toDTO(item, view());
    }

    /** Body of PUT /{id}/price: price in copper pieces. */
    public record PriceRequest(Integer priceCopper) {
    }

    @PostMapping
    public ItemDTO createItem(@RequestBody ItemDTO dto) {
        return itemMapper.toDTO(itemInteractor.create(dto), view());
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
