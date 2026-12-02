package ch.Elodin.RealmQuill.slices.clan.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.entity.Familienclan;
import ch.Elodin.RealmQuill.slices.clan.usecase.model.request.ClanUpdateRequest;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InOrder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ClanInteractorTest {

    private static final int CLAN_ID = 4;
    private static final int OTHER_CLAN_ID = 5;
    private static final int LOCATION_ID = 9;
    private static final long NOTE_ID = 12L;

    private final ClanGateway clanGateway = mock(ClanGateway.class);
    private final EntityNoteUpdater noteUpdater = mock(EntityNoteUpdater.class);
    private final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
    private final ClanRemovalListener listener = mock(ClanRemovalListener.class);
    private final ClanInteractor interactor = new ClanInteractor(clanGateway, noteUpdater, catalog, List.of(listener));

    private Clan clan;

    @BeforeEach
    void setUp() {
        clan = clan(CLAN_ID, "Rabenfeder");
        when(clanGateway.getById(CLAN_ID)).thenReturn(clan);
        when(clanGateway.findByClan(any())).thenReturn(Optional.empty());
        when(clanGateway.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    @SuppressWarnings("unchecked")
    void update_setsNameFamilyAndSeat_andRenamesTheNote() {
        final Location seat = new Location();
        final EntityGateway<Location, Integer> locations = mock(EntityGateway.class);
        when(catalog.<Location, Integer>gatewayFor(Location.class)).thenReturn(locations);
        when(locations.getById(LOCATION_ID)).thenReturn(seat);
        clan.setNoteId(NOTE_ID);

        final Clan updated = interactor.update(CLAN_ID, new ClanUpdateRequest("  Silberdorn ", true, LOCATION_ID));

        assertEquals("Silberdorn", updated.getClan());
        assertEquals(Familienclan.Y, updated.getIsFamilyClan());
        assertSame(seat, updated.getLocation());
        verify(noteUpdater).write(clan, clan.getClanNotes());
    }

    @Test
    void update_withoutSeat_andWithoutNote() {
        interactor.update(CLAN_ID, new ClanUpdateRequest("Rabenfeder", false, null));

        assertNull(clan.getLocation());
        assertEquals(Familienclan.N, clan.getIsFamilyClan());
        verify(noteUpdater, never()).write(any(), any());
    }

    @Test
    void update_rejectsEmptyAndTakenNames() {
        when(clanGateway.findByClan("Eisenwacht")).thenReturn(Optional.of(clan(OTHER_CLAN_ID, "Eisenwacht")));

        assertThrows(IllegalArgumentException.class, () -> interactor.update(CLAN_ID, new ClanUpdateRequest(" ", false, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.update(CLAN_ID, new ClanUpdateRequest("Eisenwacht", false, null)));
        verify(clanGateway, never()).save(any());
    }

    @Test
    void update_keepsItsOwnName() {
        when(clanGateway.findByClan("Rabenfeder")).thenReturn(Optional.of(clan));

        assertEquals("Rabenfeder", interactor.update(CLAN_ID, new ClanUpdateRequest("Rabenfeder", false, null)).getClan());
    }

    @Test
    void delete_informsTheListenersFirst_thenRemovesNoteAndClan() {
        interactor.delete(CLAN_ID);

        final InOrder order = inOrder(listener, noteUpdater, clanGateway);
        order.verify(listener).beforeClanRemoved(clan);
        order.verify(noteUpdater).remove(clan);
        order.verify(clanGateway).delete(clan);
    }

    private static Clan clan(int id, String name) {
        final Clan clan = new Clan();
        clan.setId(id);
        clan.setClan(name);
        return clan;
    }
}
