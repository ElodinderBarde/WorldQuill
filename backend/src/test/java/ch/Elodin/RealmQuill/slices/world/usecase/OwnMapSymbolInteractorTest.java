package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.world.entity.OwnMapSymbol;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class OwnMapSymbolInteractorTest {

    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0};
    private static final byte[] JPEG = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0};

    private final OwnMapSymbolGateway symbols = mock(OwnMapSymbolGateway.class);
    private final ImageStorage storage = mock(ImageStorage.class);
    private final List<OwnMapSymbol> stored = new ArrayList<>();
    private final Deque<String> keys = new ArrayDeque<>(List.of("aaaa", "aaaa", "bbbb"));
    private OwnMapSymbolInteractor interactor;

    @BeforeEach
    void setUp() {
        when(storage.store(any(StoredImage.class))).thenReturn("image-1");
        when(symbols.findAll()).thenAnswer(call -> List.copyOf(stored));
        when(symbols.findBySymbolKey(anyString())).thenAnswer(call -> stored.stream()
                .filter(symbol -> symbol.getSymbolKey().equals(call.getArgument(0))).findFirst());
        when(symbols.save(any())).thenAnswer(call -> {
            stored.add(call.getArgument(0));
            return call.getArgument(0);
        });
        interactor = new OwnMapSymbolInteractor(symbols, storage, Clock.fixed(Instant.EPOCH, ZoneOffset.UTC), keys::pop);
    }

    @Test
    void anUploadGetsAFreeKey_theMarkerFlagCarriesIt() {
        assertEquals("eigen:aaaa", interactor.upload(" Drachenhort ", PNG).flag());
        final OwnMapSymbol second = interactor.upload("Turm", PNG);
        assertEquals("bbbb", second.getSymbolKey());
        assertEquals("Drachenhort", stored.get(0).getName());
    }

    @Test
    void onlyPngOrWebp_andANameIsNeeded_beforeTheImageIsStored() {
        assertThrows(IllegalArgumentException.class, () -> interactor.upload("Foto", JPEG));
        assertThrows(IllegalArgumentException.class, () -> interactor.upload(" ", PNG));
        verify(storage, never()).store(any());
    }

    @Test
    void theListIsSortedByName() {
        interactor.upload("turm", PNG);
        interactor.upload("Burg", PNG);
        assertEquals(List.of("Burg", "turm"), interactor.list().stream().map(OwnMapSymbol::getName).toList());
    }
}
