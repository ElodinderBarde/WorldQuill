package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteWriter;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/** Deleting shops works only on own shops, takes notes and interiors along and keeps the loaded shops unchanged. */
class ShopRemovalInteractorTest {

    private ShopGateway shopGateway;
    private ShopRemovalStore removalStore;
    private EntityNoteWriter noteWriter;
    private List<Integer> notifiedShops;
    private ShopRemovalInteractor interactor;

    @BeforeEach
    void setUp() {
        shopGateway = mock(ShopGateway.class);
        removalStore = mock(ShopRemovalStore.class);
        noteWriter = mock(EntityNoteWriter.class);
        notifiedShops = new ArrayList<>();
        final ShopRemovalListener interiorCleanup = notifiedShops::add;
        interactor = new ShopRemovalInteractor(shopGateway, removalStore, new EntityNoteUpdater(noteWriter), List.of(interiorCleanup));
    }

    private static Shop shop(int id, Long noteId) {
        final Shop shop = new Shop();
        shop.setShopId(id);
        shop.setNoteId(noteId);
        return shop;
    }

    @Test
    void removeDeletesOnlyOwnShopsWithNotesAndInteriors() {
        final Shop withNote = shop(1, 77L);
        when(shopGateway.findOwn(List.of(1, 2, 9))).thenReturn(List.of(withNote, shop(2, null)));

        assertEquals(2, interactor.remove(List.of(1, 2, 9)));

        verify(noteWriter).delete(77L);
        verify(noteWriter, times(1)).delete(any());
        verify(removalStore).removeAll(List.of(1, 2));
        assertEquals(List.of(1, 2), notifiedShops);
        // A changed (managed) shop would be written back to its deleted row at commit: optimistic locking error.
        assertEquals(77L, withNote.getNoteId());
    }

    @Test
    void removeIgnoresNullAndDuplicateIds() {
        when(shopGateway.findOwn(List.of(4))).thenReturn(List.of(shop(4, null)));

        assertEquals(1, interactor.remove(Arrays.asList(4, null, 4)));

        verify(removalStore).removeAll(List.of(4));
    }

    @Test
    void removeWithoutOwnShopsChangesNothing() {
        when(shopGateway.findOwn(List.of(9))).thenReturn(List.of());

        assertEquals(0, interactor.remove(List.of(9)));
        assertEquals(0, interactor.remove(List.of()));

        verify(removalStore, never()).removeAll(anyCollection());
        verifyNoInteractions(noteWriter);
        assertTrue(notifiedShops.isEmpty());
    }

    @Test
    void removeOneReportsWhetherTheShopExisted() {
        when(shopGateway.findOwn(List.of(5))).thenReturn(List.of(shop(5, null)));
        when(shopGateway.findOwn(List.of(6))).thenReturn(List.of());

        assertTrue(interactor.removeOne(5));
        assertFalse(interactor.removeOne(6));

        verify(removalStore).removeAll(List.of(5));
        verify(shopGateway, never()).deleteById(any());
    }
}
