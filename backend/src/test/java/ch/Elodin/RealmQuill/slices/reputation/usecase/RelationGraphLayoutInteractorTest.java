package ch.Elodin.RealmQuill.slices.reputation.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanGateway;
import ch.Elodin.RealmQuill.slices.reputation.entity.RelationGraphPosition;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.RelationGraphPositionDTO;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class RelationGraphLayoutInteractorTest {

    private static final int CLAN_ID = 4;
    private static final int FACTION_ID = 9;
    private static final double X = 120.5;
    private static final double Y = 300;

    private final RelationGraphPositionGateway positionGateway = mock(RelationGraphPositionGateway.class);
    private final ClanGateway clanGateway = mock(ClanGateway.class);
    private final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Faction, Integer> factionGateway = mock(EntityGateway.class);
    private final RelationGraphLayoutInteractor interactor =
            new RelationGraphLayoutInteractor(positionGateway, clanGateway, catalog);

    @BeforeEach
    void setUp() {
        when(positionGateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(positionGateway.findByClan(anyInt())).thenReturn(Optional.empty());
        when(positionGateway.findByFaction(anyInt())).thenReturn(Optional.empty());
        when(catalog.<Faction, Integer>gatewayFor(Faction.class)).thenReturn(factionGateway);
    }

    @Test
    void place_createsAPositionForAKnownClan_andForAKnownFaction() {
        final Clan clan = new Clan();
        clan.setId(CLAN_ID);
        when(clanGateway.getById(CLAN_ID)).thenReturn(clan);
        final Faction faction = new Faction();
        faction.setId(FACTION_ID);
        when(factionGateway.getById(FACTION_ID)).thenReturn(faction);

        assertEquals(new RelationGraphPositionDTO(CLAN_ID, null, X, Y),
                interactor.place(new RelationGraphPositionDTO(CLAN_ID, null, X, Y)));
        final RelationGraphPositionDTO factionPosition = interactor.place(new RelationGraphPositionDTO(null, FACTION_ID, X, Y));
        assertEquals(FACTION_ID, factionPosition.factionId());
        assertNull(factionPosition.clanId());
    }

    @Test
    void place_movesAnExistingPosition_withoutLoadingTheClanAgain() {
        final RelationGraphPosition existing = new RelationGraphPosition();
        existing.setClanId(CLAN_ID);
        when(positionGateway.findByClan(CLAN_ID)).thenReturn(Optional.of(existing));

        interactor.place(new RelationGraphPositionDTO(CLAN_ID, null, X, Y));

        verify(positionGateway).save(existing);
        assertEquals(X, existing.getX());
        assertEquals(Y, existing.getY());
        verify(clanGateway, never()).getById(anyInt());
    }

    @Test
    void place_rejectsAnUnknownClan_andInvalidRequests() {
        when(clanGateway.getById(CLAN_ID)).thenThrow(new NotFoundException("Clan", CLAN_ID));

        assertThrows(NotFoundException.class, () -> interactor.place(new RelationGraphPositionDTO(CLAN_ID, null, X, Y)));
        assertThrows(IllegalArgumentException.class, () -> interactor.place(new RelationGraphPositionDTO(null, null, X, Y)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.place(new RelationGraphPositionDTO(CLAN_ID, FACTION_ID, X, Y)));
        assertThrows(IllegalArgumentException.class, () -> interactor.place(new RelationGraphPositionDTO(CLAN_ID, null, -1, Y)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.place(new RelationGraphPositionDTO(CLAN_ID, null, X, Double.NaN)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.place(new RelationGraphPositionDTO(CLAN_ID, null, RelationGraphLayoutInteractor.MAX_COORDINATE + 1, Y)));
        verify(positionGateway, never()).save(any());
    }

    @Test
    void reset_deletesAllPositionsOfTheUser() {
        final RelationGraphPosition first = new RelationGraphPosition();
        final RelationGraphPosition second = new RelationGraphPosition();
        when(positionGateway.findAll()).thenReturn(List.of(first, second));

        interactor.reset();

        verify(positionGateway).delete(first);
        verify(positionGateway).delete(second);
    }

    @Test
    void positions_listsTheStoredPositions() {
        final RelationGraphPosition stored = new RelationGraphPosition();
        stored.setFactionId(FACTION_ID);
        stored.setX(X);
        stored.setY(Y);
        when(positionGateway.findAll()).thenReturn(List.of(stored));

        final List<RelationGraphPositionDTO> positions = interactor.positions();

        assertEquals(1, positions.size());
        assertEquals(FACTION_ID, positions.getFirst().factionId());
    }
}
