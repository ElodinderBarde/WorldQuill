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

    private EntityGateway<String, Integer> gateway;
    private RandomGenerator randomGenerator;
    private LookupInteractor<String, Integer> lookupInteractor;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setUp() {
        gateway = mock(EntityGateway.class);
        randomGenerator = mock(RandomGenerator.class);
        lookupInteractor = new LookupInteractor<>(gateway, new RandomSelector(randomGenerator));
    }

    @Test
    void findRandom_picksTheEntryAtTheRandomIndex() {
        when(gateway.findAll()).thenReturn(List.of("rot", "blau", "grün"));
        when(randomGenerator.nextInt(3)).thenReturn(2);

        assertEquals(Optional.of("grün"), lookupInteractor.findRandom());
    }

    @Test
    void findRandom_emptyTable_returnsEmpty() {
        when(gateway.findAll()).thenReturn(List.of());

        assertTrue(lookupInteractor.findRandom().isEmpty());
    }
}
