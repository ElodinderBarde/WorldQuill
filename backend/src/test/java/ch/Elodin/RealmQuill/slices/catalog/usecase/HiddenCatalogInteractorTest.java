package ch.Elodin.RealmQuill.slices.catalog.usecase;

import ch.Elodin.RealmQuill.slices.catalog.entity.CatalogKind;
import ch.Elodin.RealmQuill.slices.catalog.entity.HiddenCatalogEntry;
import ch.Elodin.RealmQuill.slices.catalog.usecase.model.CatalogListing;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class HiddenCatalogInteractorTest {

    private static final int HIDDEN_ID = 2;
    private static final int OTHER_ID = 3;

    private HiddenCatalogGateway gateway;
    private HiddenCatalogInteractor interactor;

    @BeforeEach
    void setUp() {
        gateway = mock(HiddenCatalogGateway.class);
        interactor = new HiddenCatalogInteractor(gateway);
    }

    @Test
    void shown_leavesOutTheHiddenIdsOfThisCatalog() {
        when(gateway.findEntryIds(CatalogKind.MONSTER)).thenReturn(Set.of(HIDDEN_ID));

        assertEquals(List.of(1, OTHER_ID), interactor.shown(CatalogKind.MONSTER, List.of(1, HIDDEN_ID, OTHER_ID), id -> id));
    }

    @Test
    void listing_keepsAllEntriesAndMarksTheHiddenOnes() {
        when(gateway.findEntryIds(CatalogKind.ITEM)).thenReturn(Set.of(HIDDEN_ID));

        final CatalogListing<Integer> listing = interactor.listing(CatalogKind.ITEM, List.of(1, HIDDEN_ID));

        assertEquals(List.of(1, HIDDEN_ID), listing.entries());
        assertTrue(listing.isHidden(HIDDEN_ID));
        assertFalse(listing.isHidden(1));
    }

    @Test
    void setHidden_true_savesANewEntry() {
        when(gateway.find(CatalogKind.ITEM, OTHER_ID)).thenReturn(Optional.empty());
        final ArgumentCaptor<HiddenCatalogEntry> captor = ArgumentCaptor.forClass(HiddenCatalogEntry.class);

        interactor.setHidden(CatalogKind.ITEM, OTHER_ID, true);

        verify(gateway).save(captor.capture());
        assertEquals(CatalogKind.ITEM, captor.getValue().getCatalog());
        assertEquals(OTHER_ID, captor.getValue().getEntryId());
    }

    @Test
    void setHidden_trueTwice_savesNoSecondEntry() {
        when(gateway.find(CatalogKind.ITEM, OTHER_ID))
                .thenReturn(Optional.of(new HiddenCatalogEntry(CatalogKind.ITEM, OTHER_ID)));

        interactor.setHidden(CatalogKind.ITEM, OTHER_ID, true);

        verify(gateway, never()).save(any());
    }

    @Test
    void setHidden_false_deletesTheEntry() {
        final HiddenCatalogEntry entry = new HiddenCatalogEntry(CatalogKind.MONSTER, HIDDEN_ID);
        when(gateway.find(CatalogKind.MONSTER, HIDDEN_ID)).thenReturn(Optional.of(entry));

        interactor.setHidden(CatalogKind.MONSTER, HIDDEN_ID, false);

        verify(gateway).delete(entry);
    }
}
