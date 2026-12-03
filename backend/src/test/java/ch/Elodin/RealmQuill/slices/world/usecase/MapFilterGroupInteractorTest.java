package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.MapFilterGroup;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapFilterGroupRequest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MapFilterGroupInteractorTest {

    private static final int GROUP_ID = 4;
    private static final int OTHER_ID = 9;
    private static final String SHOPPING = "Einkaufen";
    private static final int LETTERS = 26;

    private final MapFilterGroupGateway gateway = mock(MapFilterGroupGateway.class);
    private final MapFilterGroupInteractor interactor = new MapFilterGroupInteractor(gateway);

    @BeforeEach
    void setUp() {
        when(gateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(gateway.findByName(anyString())).thenReturn(Optional.empty());
    }

    @Test
    void createKeepsEachSymbolOnce() {
        interactor.create(new MapFilterGroupRequest("  " + SHOPPING + " ", List.of("taverne", "bogner", "taverne", " ")));

        final ArgumentCaptor<MapFilterGroup> saved = ArgumentCaptor.forClass(MapFilterGroup.class);
        verify(gateway).save(saved.capture());
        assertEquals(SHOPPING, saved.getValue().getName());
        assertEquals(List.of("taverne", "bogner"), saved.getValue().getFlags());
    }

    @Test
    void theNameIsUniquePerUser() {
        final MapFilterGroup other = new MapFilterGroup();
        other.setId(OTHER_ID);
        when(gateway.findByName(SHOPPING)).thenReturn(Optional.of(other));

        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(new MapFilterGroupRequest(SHOPPING, List.of("taverne"))));
        verify(gateway, never()).save(any());
    }

    @Test
    void renamingKeepsTheOwnName() {
        final MapFilterGroup own = new MapFilterGroup();
        own.setId(GROUP_ID);
        when(gateway.findByName(SHOPPING)).thenReturn(Optional.of(own));
        when(gateway.modify(eq(GROUP_ID), any())).thenAnswer(call -> {
            final java.util.function.Consumer<MapFilterGroup> change = call.getArgument(1);
            change.accept(own);
            return own;
        });

        interactor.update(GROUP_ID, new MapFilterGroupRequest(SHOPPING, List.of("kirche")));

        assertEquals(List.of("kirche"), own.getFlags());
    }

    @Test
    void invalidGroupsAreRefused() {
        // Distinct keys such as "faa", "fab": doubles would be removed and not count.
        final List<String> tooMany = IntStream.rangeClosed(0, MapFilterGroupInteractor.MAX_FLAGS)
                .mapToObj(index -> "f" + (char) ('a' + index / LETTERS) + (char) ('a' + index % LETTERS))
                .toList();
        assertThrows(IllegalArgumentException.class, () -> interactor.create(new MapFilterGroupRequest(" ", List.of("a"))));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(new MapFilterGroupRequest("x".repeat(MapFilterGroupInteractor.MAX_NAME_LENGTH + 1), List.of("a"))));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(new MapFilterGroupRequest("A", tooMany)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(new MapFilterGroupRequest("A", List.of())));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(new MapFilterGroupRequest("A", null)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(new MapFilterGroupRequest("A", List.of(" "))));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(new MapFilterGroupRequest("A", List.of("Taverne"))));
        verify(gateway, never()).save(any());
    }
}
