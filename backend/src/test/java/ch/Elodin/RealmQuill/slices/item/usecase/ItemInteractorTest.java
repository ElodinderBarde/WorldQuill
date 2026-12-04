package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.catalog.entity.CatalogKind;
import ch.Elodin.RealmQuill.slices.catalog.usecase.HiddenCatalogInteractor;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;
import ch.Elodin.RealmQuill.slices.sourceaccess.entity.SourceGrant;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ItemInteractorTest {

    private ItemGateway itemGateway;
    private SourceAccessInteractor sourceAccess;
    private HiddenCatalogInteractor hiddenCatalog;
    private ItemInteractor itemInteractor;

    @BeforeEach
    void setUp() {
        itemGateway = mock(ItemGateway.class);
        sourceAccess = mock(SourceAccessInteractor.class);
        when(sourceAccess.mayRead(org.mockito.ArgumentMatchers.any())).thenReturn(true);
        when(sourceAccess.visible(org.mockito.ArgumentMatchers.<List<Item>>any(), org.mockito.ArgumentMatchers.any()))
                .thenAnswer(call -> call.getArgument(0));
        hiddenCatalog = mock(HiddenCatalogInteractor.class);
        when(hiddenCatalog.shown(eq(CatalogKind.ITEM), org.mockito.ArgumentMatchers.<List<Item>>any(), org.mockito.ArgumentMatchers.any()))
                .thenAnswer(call -> call.getArgument(1));
        itemInteractor = new ItemInteractor(itemGateway, sourceAccess, hiddenCatalog);
    }

    @Test
    void getAll_leavesOutTheItemsThatTheUserHasHidden() {
        final Item kept = item("Seil", null);
        kept.setId(1);
        final Item hidden = item("Fackel", null);
        hidden.setId(2);
        when(itemGateway.findAll()).thenReturn(List.of(kept, hidden));
        when(hiddenCatalog.shown(eq(CatalogKind.ITEM), org.mockito.ArgumentMatchers.<List<Item>>any(), org.mockito.ArgumentMatchers.any()))
                .thenAnswer(call -> call.<List<Item>>getArgument(1).stream().filter(entry -> entry.getId() != 2).toList());

        assertEquals(List.of(kept), itemInteractor.getAll());
    }

    @Test
    void setHidden_ofAnItemOfABookWithoutGrant_isNotFound() {
        final Item fromBook = item("Flammenschwert", "DMG");
        when(itemGateway.getById(7)).thenReturn(fromBook);
        when(sourceAccess.mayRead("DMG")).thenReturn(false);

        assertThrows(NotFoundException.class, () -> itemInteractor.setHidden(7, true));
        verify(hiddenCatalog, never()).setHidden(org.mockito.ArgumentMatchers.any(), anyInt(), anyBoolean());
    }

    @Test
    void setHidden_ofAVisibleItem_storesTheHiding() {
        final Item own = item("Bierhumpen", "Eigene");
        when(itemGateway.getById(1)).thenReturn(own);

        assertSame(own, itemInteractor.setHidden(1, true));
        verify(hiddenCatalog).setHidden(CatalogKind.ITEM, 1, true);
    }

    @Test
    void getAll_hidesItemsOfSourcesWithoutGrant_butKeepsOwnItems() {
        final Item fromBook = item("Flammenschwert", "Dungeon Master's Guide");
        final Item homebrew = item("Rabenfeder", null);
        final SourceGrant grant = SourceGrant.of(List.of(), List.of());
        when(itemGateway.findAll()).thenReturn(List.of(fromBook, homebrew));
        when(sourceAccess.visible(org.mockito.ArgumentMatchers.<List<Item>>any(), org.mockito.ArgumentMatchers.any()))
                .thenAnswer(call -> call.<List<Item>>getArgument(0).stream().filter(entry -> grant.allows(entry.getSourceBook())).toList());

        assertEquals(List.of(homebrew), itemInteractor.getAll());
    }

    private static Item item(String name, String sourceBook) {
        final Item item = new Item();
        item.setItemName(name);
        item.setSourceBook(sourceBook);
        return item;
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
                "Buch X", 10, 11, 12, null, "Ein Test-Gegenstand", false);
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
