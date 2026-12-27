package ch.Elodin.RealmQuill.slices.world.entity;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class CurrencyUnitsTest {

    private static final CurrencyUnit CROWN = new CurrencyUnit("KR", "Krone", 100);

    @Test
    void validated_ordersFromTheLargestValueDown() {
        final List<CurrencyUnit> units = CurrencyUnits.validated(List.of(new CurrencyUnit("He", "Heller", 1), CROWN));
        assertEquals(List.of(CROWN, new CurrencyUnit("He", "Heller", 1)), units);
    }

    @Test
    void validated_acceptsUmlautsInTheCode() {
        assertEquals("Ö", CurrencyUnits.validated(List.of(new CurrencyUnit("Ö", "Öre", 1))).get(0).code());
    }

    @Test
    void validated_rejectsWrongUnits() {
        assertThrows(IllegalArgumentException.class, () -> CurrencyUnits.validated(List.of()));
        assertThrows(IllegalArgumentException.class, () -> CurrencyUnits.validated(List.of(new CurrencyUnit("K1", "Krone", 1))));
        assertThrows(IllegalArgumentException.class, () -> CurrencyUnits.validated(List.of(new CurrencyUnit("KR", " ", 1))));
        assertThrows(IllegalArgumentException.class, () -> CurrencyUnits.validated(List.of(new CurrencyUnit("KR", "Krone", 0))));
    }

    @Test
    void validated_rejectsTheSameCodeOrValueTwice() {
        assertThrows(IllegalArgumentException.class,
                () -> CurrencyUnits.validated(List.of(CROWN, new CurrencyUnit("kr", "Kreuzer", 5))));
        assertThrows(IllegalArgumentException.class,
                () -> CurrencyUnits.validated(List.of(CROWN, new CurrencyUnit("TA", "Taler", 100))));
    }
}
