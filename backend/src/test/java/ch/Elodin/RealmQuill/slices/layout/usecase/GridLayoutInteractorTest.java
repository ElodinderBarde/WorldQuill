package ch.Elodin.RealmQuill.slices.layout.usecase;

import ch.Elodin.RealmQuill.slices.layout.entity.GridLayout;
import ch.Elodin.RealmQuill.slices.layout.entity.GridPosition;
import ch.Elodin.RealmQuill.slices.layout.entity.LayoutPage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class GridLayoutInteractorTest {

    private static final int HOME_COLUMNS = LayoutPage.HOME.columns();

    private final GridLayoutGateway gateway = mock(GridLayoutGateway.class);
    private final GridLayoutInteractor layouts = new GridLayoutInteractor(gateway,
            Clock.fixed(Instant.parse("2026-12-02T12:00:00Z"), ZoneOffset.UTC));

    @BeforeEach
    void setUp() {
        when(gateway.findByPage(LayoutPage.HOME)).thenReturn(Optional.empty());
        when(gateway.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void withoutSavedLayout_thePageUsesItsDefault() {
        assertTrue(layouts.layout(LayoutPage.HOME).positions().isEmpty());
    }

    @Test
    void validPositionsAreSaved_andReplaceTheOldLayout() {
        final GridLayout old = new GridLayout(LayoutPage.HOME);
        old.setPositions(List.of(new GridPosition("npcPicture", 0, 0, 10, 2)));
        when(gateway.findByPage(LayoutPage.HOME)).thenReturn(Optional.of(old));
        final List<GridPosition> positions = List.of(new GridPosition("npcPicture", 80, 10, 20, 4),
                new GridPosition("partyOverview", 0, 0, HOME_COLUMNS, 3));

        assertEquals(positions, layouts.save(LayoutPage.HOME, positions).positions());
        verify(gateway).save(old);
    }

    @Test
    void positionsOutsideTheGrid_badIds_andDuplicates_areRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> layouts.save(LayoutPage.HOME, List.of(new GridPosition("a", 90, 0, 20, 1))));
        assertThrows(IllegalArgumentException.class,
                () -> layouts.save(LayoutPage.HOME, List.of(new GridPosition("a", 0, 0, 0, 1))));
        assertThrows(IllegalArgumentException.class,
                () -> layouts.save(LayoutPage.HOME, List.of(new GridPosition("<script>", 0, 0, 1, 1))));
        assertThrows(IllegalArgumentException.class, () -> layouts.save(LayoutPage.HOME,
                List.of(new GridPosition("a", 0, 0, 1, 1), new GridPosition("a", 1, 0, 1, 1))));
        assertThrows(IllegalArgumentException.class, () -> layouts.save(LayoutPage.HOME, List.of()));
        assertThrows(IllegalArgumentException.class, () -> layouts.save(LayoutPage.HOME,
                Collections.nCopies(GridLayoutInteractor.MAX_POSITIONS + 1, new GridPosition("a", 0, 0, 1, 1))));
        verify(gateway, never()).save(any());
    }

    @Test
    void reset_deletesTheSavedLayout() {
        final GridLayout saved = new GridLayout(LayoutPage.HOME);
        when(gateway.findByPage(LayoutPage.HOME)).thenReturn(Optional.of(saved));

        layouts.reset(LayoutPage.HOME);

        verify(gateway).delete(saved);
    }
}
