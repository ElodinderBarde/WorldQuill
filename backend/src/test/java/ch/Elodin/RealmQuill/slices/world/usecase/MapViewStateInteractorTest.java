package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.MapViewState;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapViewStateRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.MapViewStateDTO;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MapViewStateInteractorTest {

    private static final int LOCATION_ID = 12;
    private static final long DRAWN_MAP_ID = 30L;

    private final MapViewStateGateway gateway = mock(MapViewStateGateway.class);
    private final MapScopes mapScopes = mock(MapScopes.class);
    private final MapViewStateInteractor interactor = new MapViewStateInteractor(gateway, mapScopes);

    @BeforeEach
    void setUp() {
        when(gateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(gateway.findOn(any())).thenReturn(Optional.empty());
    }

    @Test
    void get_withoutStoredState_isEmptyAndNotStored() {
        final MapViewStateDTO state = interactor.get(new MapScope.Place(LOCATION_ID));

        assertFalse(state.stored());
        assertEquals(List.of(), state.hiddenLayers());
        verify(mapScopes).requireVisible(new MapScope.Place(LOCATION_ID));
    }

    @Test
    void save_newState_namesItsMap_andCleansTheLists() {
        final MapViewStateDTO saved = interactor.save(new MapScope.DrawnFloor(DRAWN_MAP_ID), new MapViewStateRequest(
                List.of(" 4 ", "none", "4", ""), List.of("4|taverne"), Arrays.asList(7, 7, null, -1, 9), null));

        final ArgumentCaptor<MapViewState> state = ArgumentCaptor.forClass(MapViewState.class);
        verify(gateway).save(state.capture());
        assertEquals(DRAWN_MAP_ID, state.getValue().getDrawnMapId());
        assertEquals(null, state.getValue().getLocationId());
        assertEquals(List.of("4", "none"), state.getValue().getHiddenLayers());
        assertEquals(List.of("7", "9"), state.getValue().getHiddenMarkers());
        assertTrue(saved.stored());
        assertEquals(List.of(7, 9), saved.hiddenMarkers());
        assertEquals(List.of(), saved.hiddenZones());
    }

    @Test
    void save_existingState_isReplaced() {
        final MapViewState existing = new MapViewState();
        existing.setLocationId(LOCATION_ID);
        existing.setHiddenZones(List.of("3"));
        when(gateway.findOn(new MapScope.Place(LOCATION_ID))).thenReturn(Optional.of(existing));

        interactor.save(new MapScope.Place(LOCATION_ID), new MapViewStateRequest(List.of(), List.of(), List.of(), List.of(5)));

        final ArgumentCaptor<MapViewState> state = ArgumentCaptor.forClass(MapViewState.class);
        verify(gateway).save(state.capture());
        assertSame(existing, state.getValue());
        assertEquals(List.of("5"), existing.getHiddenZones());
    }

    @Test
    void save_onAMapOfAnotherUser_storesNothing() {
        doThrow(new IllegalArgumentException("nicht gefunden")).when(mapScopes).requireVisible(new MapScope.Place(LOCATION_ID));

        assertThrows(IllegalArgumentException.class, () -> interactor.save(new MapScope.Place(LOCATION_ID),
                new MapViewStateRequest(List.of(), List.of(), List.of(), List.of())));
        verify(gateway, never()).save(any());
    }

    @Test
    void save_refusesTooLongKeysAndTooManyEntries() {
        final String longKey = "x".repeat(MapViewStateInteractor.MAX_KEY_LENGTH + 1);
        assertThrows(IllegalArgumentException.class, () -> MapViewStateInteractor.validKeys(List.of(longKey)));
        final List<Integer> tooMany = IntStream.rangeClosed(1, MapViewStateInteractor.MAX_ENTRIES + 1).boxed().toList();
        assertThrows(IllegalArgumentException.class, () -> MapViewStateInteractor.validIds(tooMany));
    }
}
