package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.MapLayer;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapLayerRequest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.Optional;
import java.util.function.Consumer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MapLayerInteractorTest {

    private static final int LAYER_ID = 4;
    private static final int OTHER_ID = 9;
    private static final String POLITICS = "Politik";

    private final MapLayerGateway gateway = mock(MapLayerGateway.class);
    private final MapLayerInteractor interactor = new MapLayerInteractor(gateway);

    @BeforeEach
    void setUp() {
        when(gateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(gateway.findByName(anyString())).thenReturn(Optional.empty());
    }

    @Test
    void createTrimsTheName() {
        interactor.create(new MapLayerRequest("  " + POLITICS + " "));

        final ArgumentCaptor<MapLayer> saved = ArgumentCaptor.forClass(MapLayer.class);
        verify(gateway).save(saved.capture());
        assertEquals(POLITICS, saved.getValue().getName());
    }

    @Test
    void theNameIsRequiredAndShort() {
        assertThrows(IllegalArgumentException.class, () -> interactor.create(new MapLayerRequest(" ")));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(new MapLayerRequest(null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(new MapLayerRequest("x".repeat(MapLayerInteractor.MAX_NAME_LENGTH + 1))));
        verify(gateway, never()).save(any());
    }

    @Test
    void theNameIsUniquePerUser() {
        final MapLayer other = new MapLayer();
        other.setId(OTHER_ID);
        when(gateway.findByName(POLITICS)).thenReturn(Optional.of(other));

        assertThrows(IllegalArgumentException.class, () -> interactor.create(new MapLayerRequest(POLITICS)));
        verify(gateway, never()).save(any());
    }

    @Test
    void renamingKeepsTheOwnName() {
        final MapLayer own = new MapLayer();
        own.setId(LAYER_ID);
        own.setName(POLITICS);
        when(gateway.findByName(POLITICS)).thenReturn(Optional.of(own));
        when(gateway.modify(eq(LAYER_ID), any())).thenAnswer(call -> {
            final Consumer<MapLayer> change = call.getArgument(1);
            change.accept(own);
            return own;
        });

        interactor.update(LAYER_ID, new MapLayerRequest(POLITICS));

        assertEquals(POLITICS, own.getName());
    }
}
