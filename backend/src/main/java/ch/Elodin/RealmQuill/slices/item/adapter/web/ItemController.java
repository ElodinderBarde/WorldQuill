package ch.Elodin.RealmQuill.slices.item.adapter.web;

import ch.Elodin.RealmQuill.slices.catalog.usecase.model.HiddenRequest;
import ch.Elodin.RealmQuill.slices.item.adapter.mapper.ItemMapper;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemInteractor;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemPriceInteractor;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemInteractor itemInteractor;
    private final ItemPriceInteractor itemPrices;
    private final ItemMapper itemMapper;

    public ItemController(ItemInteractor itemInteractor, ItemPriceInteractor itemPrices, ItemMapper itemMapper) {
        this.itemInteractor = itemInteractor;
        this.itemPrices = itemPrices;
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
            return itemMapper.toDTOs(itemInteractor.getCatalog(), itemPrices.ownPrices());
        }
        return itemMapper.toDTOs(itemInteractor.getAll(), itemPrices.ownPrices());
    }

    @PutMapping("/{id}/hidden")
    public ItemDTO setHidden(@PathVariable int id, @RequestBody HiddenRequest request) {
        return itemMapper.withHidden(itemInteractor.setHidden(id, request.hidden()), request.hidden(),
                itemPrices.ownPrices());
    }

    /** Own price of the current user. Body {"priceCopper": 250}. The answer does not know the mark "hidden". */
    @PutMapping("/{id}/price")
    public ItemDTO setOwnPrice(@PathVariable int id, @RequestBody PriceRequest request) {
        final Item item = itemPrices.setOwnPrice(id, request.priceCopper());
        return itemMapper.toDTO(item, itemPrices.ownPrices());
    }

    /** Removes the own price of the current user: the catalog price applies again. */
    @DeleteMapping("/{id}/price")
    public ItemDTO resetOwnPrice(@PathVariable int id) {
        final Item item = itemPrices.resetOwnPrice(id);
        return itemMapper.toDTO(item, itemPrices.ownPrices());
    }

    /** Body of PUT /{id}/price: price in copper pieces. */
    public record PriceRequest(Integer priceCopper) {
    }

    @PostMapping
    public ItemDTO createItem(@RequestBody ItemDTO dto) {
        return itemMapper.toDTO(itemInteractor.create(dto), itemPrices.ownPrices());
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
