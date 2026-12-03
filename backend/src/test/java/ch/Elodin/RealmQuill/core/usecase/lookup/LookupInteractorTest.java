package ch.Elodin.RealmQuill.core.usecase.lookup;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;
import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class LookupInteractorTest {

    private static final int CHOSEN_INDEX = 2;

    /**
     * Fixed "random" index. A Mockito mock of the JDK interface RandomGenerator fails on newer JDKs
     * (Byte Buddy cannot instrument it), a small fake works everywhere.
     */
    private static final class FixedIndexGenerator implements RandomGenerator {

        @Override
        public long nextLong() {
            return CHOSEN_INDEX;
        }

        @Override
        public int nextInt(int bound) {
            return CHOSEN_INDEX;
        }
    }

    private final LookupWritePolicy policy = mock(LookupWritePolicy.class);
    private EntityGateway<String, Integer> gateway;
    private LookupInteractor<String, Integer> lookupInteractor;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setUp() {
        gateway = mock(EntityGateway.class);
        lookupInteractor = new LookupInteractor<>(gateway, new RandomSelector(new FixedIndexGenerator()), policy);
    }

    @Test
    void findRandom_picksTheEntryAtTheRandomIndex() {
        when(gateway.findAll()).thenReturn(List.of("rot", "blau", "grün"));

        assertEquals(Optional.of("grün"), lookupInteractor.findRandom());
    }

    @Test
    void findRandom_emptyTable_returnsEmpty() {
        when(gateway.findAll()).thenReturn(List.of());

        assertTrue(lookupInteractor.findRandom().isEmpty());
    }

    @Test
    void create_refusedByThePolicy_savesNothing() {
        doThrow(new ForbiddenException("gesperrt")).when(policy).requireMayAdd();

        assertThrows(ForbiddenException.class, () -> lookupInteractor.create("lila"));
        verify(gateway, never()).save(any());
    }

    @Test
    void remove_allowed_deletesTheEntry() {
        when(gateway.getById(7)).thenReturn("lila");

        lookupInteractor.remove(7);

        verify(gateway).delete("lila");
    }

    @Test
    void remove_refusedByThePolicy_deletesNothing() {
        doThrow(new ForbiddenException("nur Admin")).when(policy).requireMayRemove();

        assertThrows(ForbiddenException.class, () -> lookupInteractor.remove(7));
        verify(gateway, never()).delete(any());
    }

    @Test
    void addOnlyPolicy_allowsAdding_andRefusesRemoving() {
        final LookupWritePolicy addOnly = new AddOnlyLookupPolicy();

        addOnly.requireMayAdd();
        assertThrows(ForbiddenException.class, addOnly::requireMayRemove);
    }
}
