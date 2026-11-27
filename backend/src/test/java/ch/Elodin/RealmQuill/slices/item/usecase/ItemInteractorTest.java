package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ItemInteractorTest {

    private ItemGateway itemGateway;
    private ItemInteractor itemInteractor;

    @BeforeEach
    void setUp() {
        itemGateway = mock(ItemGateway.class);
        itemInteractor = new ItemInteractor(itemGateway);
    }

    @Test
    void getAllResources_returnsDistinctSourceBooks() {
        when(itemGateway.findDistinctSourceBooks()).thenReturn(List.of("Buch A", "Buch B"));

        final List<String> result = itemInteractor.getAllResources();

        assertEquals(List.of("Buch A", "Buch B"), result);
        verify(itemGateway, times(1)).findDistinctSourceBooks();
    }

    @Test
    void create_copiesRequestIntoItemAndSavesIt() {
        final ItemDTO request = new ItemDTO(0, "Test Item", 100, "Gift", "Selten",
                "Buch X", 10, 11, 12, null, "Ein Test-Gegenstand");
        final Item saved = new Item();
        saved.setId(1);
        final ArgumentCaptor<Item> captor = ArgumentCaptor.forClass(Item.class);
        when(itemGateway.save(captor.capture())).thenReturn(saved);

        final Item result = itemInteractor.create(request);

        assertSame(saved, result);
        final Item item = captor.getValue();
        assertEquals("Test Item", item.getItemName());
        assertEquals(100, item.getPrice());
        assertEquals("Buch X", item.getSourceBook());
        assertEquals(12, item.getPage3());
        assertEquals("Ein Test-Gegenstand", item.getDescription());
    }

    @Test
    void getAllRarities_returnsEachRarityOnce() {
        when(itemGateway.findAll()).thenReturn(List.of(item("Selten"), item("Selten"), item("Legendär")));

        assertEquals(List.of("Selten", "Legendär"), itemInteractor.getAllRarities());
    }

    private Item item(String rarity) {
        final Item item = new Item();
        item.setRarity(rarity);
        return item;
    }
}
