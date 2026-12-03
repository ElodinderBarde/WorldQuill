package ch.Elodin.RealmQuill.slices.reputation.usecase;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLog;
import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLogKind;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanGateway;
import ch.Elodin.RealmQuill.slices.player.usecase.PlayerCharacterGateway;
import ch.Elodin.RealmQuill.slices.reputation.entity.ClanRelation;
import ch.Elodin.RealmQuill.slices.reputation.entity.Reputation;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflict;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflictKey;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationEvent;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationSpread;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationChange;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationEffect;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ReputationInteractorTest {

    private static final int THIEVES = 1;
    private static final int GUARD = 2;
    private static final int MERCHANTS = 3;

    private final ReputationGateway reputationGateway = mock(ReputationGateway.class);
    private final ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog catalog =
            mock(ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog.class);
    private final ClanRelationGateway relationGateway = mock(ClanRelationGateway.class);
    private final ClanGateway clanGateway = mock(ClanGateway.class);
    private final List<ReputationEvent> savedEvents = new ArrayList<>();
    // In-memory history, newest first like the database query.
    private final ReputationEventGateway eventGateway = new ReputationEventGateway() {
        private long nextId = 1;

        @Override public ReputationEvent save(ReputationEvent event) {
            if (event.getId() == null) {
                event.setId(nextId++);
                savedEvents.add(event);
            }
            return event;
        }

        @Override public List<ReputationEvent> findByReputationId(int id) {
            return savedEvents.stream().filter(event -> event.getReputation().getId() == id).toList().reversed();
        }

        @Override public ReputationEvent getById(long eventId) {
            return savedEvents.stream().filter(event -> event.getId() == eventId).findFirst().orElseThrow();
        }

        @Override public List<ReputationEvent> findCausedBy(long eventId) {
            return savedEvents.stream().filter(event -> event.getCausedBy() != null && event.getCausedBy().getId() == eventId).toList();
        }

        @Override public void delete(ReputationEvent event) { savedEvents.remove(event); }
    };
    private final GameLog gameLog = mock(GameLog.class);
    private final ReputationInteractor interactor = new ReputationInteractor(reputationGateway, eventGateway,
            relationGateway, clanGateway, mock(PlayerCharacterGateway.class), new ReputationSpread(),
            Clock.fixed(Instant.parse("2026-11-27T19:00:00Z"), ZoneOffset.UTC), catalog, gameLog);

    private Reputation thievesStanding;
    private int lastStandingId;

    @BeforeEach
    void setUp() {
        thievesStanding = standing(THIEVES, 10);
        when(reputationGateway.findStanding(THIEVES, null)).thenReturn(Optional.of(thievesStanding));
        when(reputationGateway.findStanding(GUARD, null)).thenReturn(Optional.empty());
        when(reputationGateway.findStanding(MERCHANTS, null)).thenReturn(Optional.empty());
        when(clanGateway.getById(anyInt())).thenAnswer(call -> clan(call.getArgument(0)));
        when(reputationGateway.save(any())).thenAnswer(call -> withId(call.getArgument(0)));
        when(relationGateway.findAll()).thenReturn(List.of(
                relation(THIEVES, GUARD, ClanRelation.ENEMY), relation(MERCHANTS, THIEVES, ClanRelation.FRIENDLY)));
    }

    @Test
    void preview_showsDirectAndSpreadEffects_withoutSaving() {
        final List<ReputationEffect> effects = interactor.preview(change(20, true));

        assertEquals(3, effects.size());
        assertEquals(30, effects.get(0).amountAfter());
        assertNull(effects.get(0).relation());
        assertEquals(-10, effects.get(1).change());
        assertEquals(ClanRelation.ENEMY, effects.get(1).relation());
        assertEquals(5, effects.get(2).change());
        assertEquals(10, thievesStanding.getAmount());
        verify(reputationGateway, never()).save(any());
        assertTrue(savedEvents.isEmpty());
    }

    @Test
    void apply_changesStandings_createsMissingOnes_andLinksTheEvents() {
        final List<ReputationEffect> effects = interactor.apply(change(20, true));

        assertEquals(30, thievesStanding.getAmount());
        assertEquals(GUARD, effects.get(1).reputation().getClan().getId());
        assertEquals(-10, effects.get(1).reputation().getAmount());
        assertEquals(3, savedEvents.size());
        assertEquals("Diebstahl verhindert", savedEvents.get(0).getReason());
        assertNull(savedEvents.get(0).getCausedBy());
        assertSame(savedEvents.get(0), savedEvents.get(1).getCausedBy());
        assertTrue(savedEvents.get(1).getReason().startsWith("Folge ueber Beziehung ENEMY"));
        verify(gameLog).record(GameLogKind.REPUTATION,
                "Ruf von Gruppe bei Clan 1 +20 (+2 durch Ausbreitung): Diebstahl verhindert", null);
    }

    @Test
    void withoutSpread_onlyTheDirectStandingChanges() {
        assertEquals(1, interactor.apply(change(-5, false)).size());
        assertEquals(5, thievesStanding.getAmount());
    }

    @Test
    void invalidChanges_areRejected() {
        assertThrows(IllegalArgumentException.class, () -> interactor.apply(change(0, true)));
        assertThrows(IllegalArgumentException.class, () -> interactor.apply(change(2001, true)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.apply(new ReputationChange(null, null, null, 5, null, false)));
        verify(reputationGateway, never()).findStanding(anyInt(), isNull());
    }

    @Test
    @SuppressWarnings("unchecked")
    void factionStanding_isCreatedAndDoesNotSpread() {
        final var faction = new ch.Elodin.RealmQuill.slices.world.entity.Faction();
        faction.setId(7);
        faction.setName("Ewiges Feuer");
        final ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway<ch.Elodin.RealmQuill.slices.world.entity.Faction, Integer> factions =
                mock(ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway.class);
        when(catalog.<ch.Elodin.RealmQuill.slices.world.entity.Faction, Integer>gatewayFor(ch.Elodin.RealmQuill.slices.world.entity.Faction.class))
                .thenReturn(factions);
        when(factions.getById(7)).thenReturn(faction);
        when(reputationGateway.findFactionStanding(7, null)).thenReturn(Optional.empty());

        final var effects = interactor.apply(new ReputationChange(null, null, null, 30, "Opfergabe", true, 7));

        assertEquals(1, effects.size(), "factions have no clan relations");
        assertEquals(faction, effects.get(0).reputation().getTargetFaction());
        assertEquals(30, effects.get(0).reputation().getAmount());
        assertEquals("Ewiges Feuer", effects.get(0).reputation().partyName());
    }

    @Test
    void deleteBooking_removesItsSpread_andCalculatesTheStandingsAgain() {
        final List<ReputationEffect> first = interactor.apply(change(20, true));
        interactor.apply(change(-5, false));
        final Reputation guardStanding = first.get(1).reputation();
        final ReputationEvent laterBooking = savedEvents.get(savedEvents.size() - 1);

        interactor.deleteBooking(savedEvents.get(0).getId());

        assertEquals(5, thievesStanding.getAmount(), "start 10, only the -5 booking is left");
        assertEquals(5, laterBooking.getAmountAfter());
        assertEquals(0, guardStanding.getAmount(), "the spread booking is gone too");
        assertEquals(List.of(laterBooking), savedEvents);
    }

    @Test
    void deleteBooking_ofASpreadBooking_keepsItsCause() {
        interactor.apply(change(20, true));
        final ReputationEvent cause = savedEvents.get(0);

        interactor.deleteBooking(savedEvents.get(1).getId());

        assertEquals(30, thievesStanding.getAmount());
        assertEquals(2, savedEvents.size());
        assertTrue(savedEvents.contains(cause));
    }

    /** Gives a new standing an id, like the database does on insert. */
    private Reputation withId(Reputation reputation) {
        if (reputation.getId() == 0) {
            reputation.setId(++lastStandingId);
        }
        return reputation;
    }

    private static ReputationChange change(int amount, boolean spread) {
        return new ReputationChange(null, THIEVES, null, amount, " Diebstahl verhindert ", spread);
    }

    private static Reputation standing(int clanId, int amount) {
        final Reputation reputation = new Reputation();
        reputation.setClan(clan(clanId));
        reputation.applyChange(amount);
        return reputation;
    }

    private static Clan clan(int id) {
        final Clan clan = new Clan();
        clan.setId(id);
        clan.setClan("Clan " + id);
        return clan;
    }

    private static ReputationConflict relation(int source, int target, ClanRelation kind) {
        final ReputationConflict relation = new ReputationConflict();
        relation.setId(new ReputationConflictKey(source, target));
        relation.setRelation(kind);
        return relation;
    }
}
