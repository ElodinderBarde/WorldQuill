package ch.Elodin.RealmQuill.slices.dashboard.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.dashboard.entity.DashboardCounter;
import ch.Elodin.RealmQuill.slices.dashboard.entity.DashboardFigure;
import ch.Elodin.RealmQuill.slices.dashboard.usecase.model.FigureValue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class DashboardInteractorTest {

    private static final long OWNER_ID = 5L;
    private static final int WORLD = 1;
    private static final int OTHER_WORLD = 2;
    private static final long ACTIVE_QUESTS = 4L;

    private final DashboardCounterGateway counters = mock(DashboardCounterGateway.class);
    private final DashboardCounts counts = mock(DashboardCounts.class);
    private final CurrentUserGateway currentUser = mock(CurrentUserGateway.class);
    private final DashboardInteractor dashboard = new DashboardInteractor(counters, counts, currentUser);
    private final List<DashboardCounter> stored = new ArrayList<>();

    @BeforeEach
    void setUp() {
        final AppUser user = new AppUser();
        user.setId(OWNER_ID);
        when(currentUser.currentUser()).thenReturn(user);
        when(counters.findAll()).thenReturn(stored);
        when(counts.counted(anyLong(), any())).thenReturn(Map.of(DashboardFigure.QUESTS_ACTIVE, ACTIVE_QUESTS));
    }

    @Test
    void figures_addTheStoredCorrectionToTheCount_inTheWorldOrInAllWorlds() {
        stored.add(counter(WORLD, DashboardFigure.QUESTS_ACTIVE, -1));
        stored.add(counter(WORLD, DashboardFigure.SESSIONS, 3));
        stored.add(counter(OTHER_WORLD, DashboardFigure.SESSIONS, 2));
        stored.add(counter(null, DashboardFigure.NOTES, 1));

        final List<FigureValue> inWorld = dashboard.figures(WORLD);
        final List<FigureValue> all = dashboard.figures(null);

        assertEquals(ACTIVE_QUESTS - 1, value(inWorld, DashboardFigure.QUESTS_ACTIVE).total());
        assertEquals(3, value(inWorld, DashboardFigure.SESSIONS).total());
        assertEquals(5, value(all, DashboardFigure.SESSIONS).total());
        assertEquals(1, value(inWorld, DashboardFigure.NOTES).total(), "notes have no world");
        assertEquals(DashboardFigure.values().length, all.size());
    }

    @Test
    void adjust_firstTime_createsTheCounterOfTheWorld() {
        final ArgumentCaptor<DashboardCounter> saved = ArgumentCaptor.forClass(DashboardCounter.class);
        when(counters.save(saved.capture())).thenAnswer(call -> {
            stored.add(call.getArgument(0));
            return call.getArgument(0);
        });

        final FigureValue sessions = dashboard.adjust(DashboardFigure.SESSIONS, WORLD, 1);

        assertEquals(WORLD, saved.getValue().getCampaignId());
        assertEquals(1, saved.getValue().getAmount());
        assertEquals(1, sessions.total());
    }

    @Test
    void adjust_existingCounter_changesIt_andAFigureWithoutWorldIgnoresTheWorld() {
        final DashboardCounter sessions = counter(WORLD, DashboardFigure.SESSIONS, 2);
        stored.add(sessions);
        when(counters.save(any())).thenAnswer(call -> call.getArgument(0));

        dashboard.adjust(DashboardFigure.SESSIONS, WORLD, -1);
        assertEquals(1, sessions.getAmount());

        final ArgumentCaptor<DashboardCounter> saved = ArgumentCaptor.forClass(DashboardCounter.class);
        dashboard.adjust(DashboardFigure.NOTE_WORDS, WORLD, 10);
        verify(counters, org.mockito.Mockito.times(2)).save(saved.capture());
        assertNull(saved.getValue().getCampaignId());
    }

    @Test
    void adjust_withoutWorldOrWithoutChange_isRejected() {
        assertThrows(IllegalArgumentException.class, () -> dashboard.adjust(DashboardFigure.SESSIONS, null, 1));
        assertThrows(IllegalArgumentException.class, () -> dashboard.adjust(DashboardFigure.SESSIONS, WORLD, 0));
        assertThrows(IllegalArgumentException.class,
                () -> dashboard.adjust(DashboardFigure.SESSIONS, WORLD, DashboardInteractor.MAX_DELTA + 1));
        verify(counters, never()).save(any());
        assertTrue(DashboardFigure.QUESTS_ACTIVE.isCounted());
    }

    private static DashboardCounter counter(Integer world, DashboardFigure figure, int amount) {
        final DashboardCounter counter = new DashboardCounter(world, figure);
        counter.add(amount);
        return counter;
    }

    private static FigureValue value(List<FigureValue> values, DashboardFigure figure) {
        return values.stream().filter(value -> value.figure() == figure).findFirst().orElseThrow();
    }
}
