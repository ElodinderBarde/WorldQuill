package ch.Elodin.RealmQuill.core.usecase.lookup;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;
import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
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

    private EntityGateway<String, Integer> gateway;
    private LookupInteractor<String, Integer> lookupInteractor;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setUp() {
        gateway = mock(EntityGateway.class);
        lookupInteractor = new LookupInteractor<>(gateway, new RandomSelector(new FixedIndexGenerator()));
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
}
