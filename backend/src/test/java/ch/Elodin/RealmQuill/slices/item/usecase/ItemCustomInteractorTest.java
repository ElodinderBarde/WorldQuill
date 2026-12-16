package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.core.entity.OfficialRules;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.entity.ItemOrigin;
import ch.Elodin.RealmQuill.slices.item.entity.UserItemCustom;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemCustoms;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemPrices;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemView;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ItemCustomInteractorTest {

    private static final int ROPE_ID = 7;
    private static final Long STORED_ROW_ID = 1L;
    private static final Long VIEWER_ID = 3L;
    private static final Long OTHER_ID = 4L;

    private final ItemInteractor items = mock(ItemInteractor.class);
    private final UserItemCustomGateway customs = mock(UserItemCustomGateway.class);
    private final CurrentUserGateway currentUser = mock(CurrentUserGateway.class);
    private final ItemCustomInteractor interactor = new ItemCustomInteractor(items, customs, currentUser);

    @Test
    void ownValues_replaceTheCatalogOnlyForTheirItem() {
        final UserItemCustom own = new UserItemCustom(ROPE_ID);
        own.customize("Elfenseil", null);
        own.changeNote("Liegt in der Höhle");
        when(customs.findAll()).thenReturn(List.of(own));
        final Item rope = item(ROPE_ID, "Seil", "common");
        final Item torch = item(ROPE_ID + 1, "Fackel", "common");

        final ItemCustoms values = interactor.ownCustoms();

        assertEquals("Elfenseil", values.nameOf(rope));
        assertTrue(values.hasOwnName(rope));
        assertEquals("common", values.rarityOf(rope), "no own rarity: catalog rarity");
        assertFalse(values.hasOwnRarity(rope));
        assertEquals("Liegt in der Höhle", values.noteOf(rope));
        assertEquals("Fackel", values.nameOf(torch));
        assertNull(values.noteOf(torch));
    }

    @Test
    void customize_firstTime_storesOnlyTheValuesThatDifferFromTheCatalog() {
        when(items.getReadable(ROPE_ID)).thenReturn(item(ROPE_ID, "Seil", "common"));
        when(items.getAllRarities()).thenReturn(List.of("common", "rare"));
        when(customs.findByItemId(ROPE_ID)).thenReturn(Optional.empty());
        final ArgumentCaptor<UserItemCustom> saved = ArgumentCaptor.forClass(UserItemCustom.class);

        interactor.customize(ROPE_ID, " Seil ", "rare");

        verify(customs).save(saved.capture());
        assertNull(saved.getValue().getItemName(), "the catalog name is no own name");
        assertEquals("rare", saved.getValue().getRarity());
    }

    @Test
    void customize_withAnUnknownRarity_isRejected() {
        when(items.getReadable(ROPE_ID)).thenReturn(item(ROPE_ID, "Seil", "common"));
        when(items.getAllRarities()).thenReturn(List.of("common"));

        assertThrows(IllegalArgumentException.class, () -> interactor.customize(ROPE_ID, null, "mythisch"));
        verify(customs, never()).save(any());
    }

    @Test
    void reset_keepsTheNote() {
        when(items.getReadable(ROPE_ID)).thenReturn(item(ROPE_ID, "Seil", "common"));
        final UserItemCustom withNote = stored("Elfenseil", "Notiz");
        when(customs.findByItemId(ROPE_ID)).thenReturn(Optional.of(withNote));

        interactor.reset(ROPE_ID);

        verify(customs).save(withNote);
        assertNull(withNote.getItemName());
        assertEquals("Notiz", withNote.getNote());
    }

    @Test
    void reset_withoutNote_deletesTheRow() {
        when(items.getReadable(ROPE_ID)).thenReturn(item(ROPE_ID, "Seil", "common"));
        final UserItemCustom nameOnly = stored("Elfenseil", null);
        when(customs.findByItemId(ROPE_ID)).thenReturn(Optional.of(nameOnly));

        interactor.reset(ROPE_ID);

        verify(customs).delete(nameOnly);
        verify(customs, never()).save(any());
    }

    @Test
    void changeNote_emptyWithoutRow_storesNothing_andATooLongNoteIsRejected() {
        when(items.getReadable(ROPE_ID)).thenReturn(item(ROPE_ID, "Seil", "common"));
        when(customs.findByItemId(ROPE_ID)).thenReturn(Optional.empty());

        interactor.changeNote(ROPE_ID, "   ");

        verify(customs, never()).save(any());
        verify(customs, never()).delete(any());
        final String tooLong = "x".repeat(ItemCustomInteractor.MAX_NOTE_LENGTH + 1);
        assertThrows(IllegalArgumentException.class, () -> interactor.changeNote(ROPE_ID, tooLong));
    }

    @Test
    void origin_dependsOnTheSourceAndTheCreator() {
        final AppUser viewer = new AppUser();
        viewer.setId(VIEWER_ID);
        when(currentUser.currentUser()).thenReturn(viewer);
        when(customs.findAll()).thenReturn(List.of());
        final ItemView view = interactor.viewWith(ItemPrices.CATALOG_ONLY);

        final Item official = item(1, "Seil", "common");
        official.setSourceBook(OfficialRules.SOURCE_NAME);
        final Item book = item(2, "Seil", "common");
        final Item own = item(3, "Seil", "common");
        own.setCreatedBy(VIEWER_ID);
        final Item others = item(4, "Seil", "common");
        others.setCreatedBy(OTHER_ID);

        assertEquals(ItemOrigin.OFFICIAL, view.originOf(official));
        assertEquals(ItemOrigin.BOOK, view.originOf(book));
        assertEquals(ItemOrigin.OWN, view.originOf(own));
        assertEquals(ItemOrigin.OTHERS, view.originOf(others));
        assertNull(ItemView.pricesOnly(ItemPrices.CATALOG_ONLY).originOf(own), "shop lists know no viewer");
    }

    // A stored row: it has an id, so an empty row is deleted and not only left out.
    private static UserItemCustom stored(String name, String note) {
        final UserItemCustom custom = spy(new UserItemCustom(ROPE_ID));
        doReturn(STORED_ROW_ID).when(custom).getId();
        custom.customize(name, null);
        custom.changeNote(note);
        return custom;
    }

    private static Item item(int id, String name, String rarity) {
        final Item item = new Item();
        item.setId(id);
        item.setItemName(name);
        item.setRarity(rarity);
        item.setSourceBook("Eigenes Buch");
        return item;
    }
}
