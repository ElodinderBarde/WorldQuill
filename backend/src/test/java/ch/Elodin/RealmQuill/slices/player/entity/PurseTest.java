package ch.Elodin.RealmQuill.slices.player.entity;

import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PurseTest {

    @Test
    void customCoins_leaveOutEmptyUnitsAndTrimTheCode() {
        final Map<String, Integer> coins = new HashMap<>();
        coins.put(" KR ", 3);
        coins.put("HE", 0);
        coins.put("TA", null);

        assertEquals(Map.of("KR", 3), new Purse(0, 0, 0, 0, 0, coins).custom());
    }

    @Test
    void customCoins_areNeverNegative() {
        assertThrows(IllegalArgumentException.class, () -> new Purse(0, 0, 0, 0, 0, Map.of("KR", -1)));
    }

    @Test
    void customCoins_doNotCountForTheCopperValue() {
        assertEquals(100L, new Purse(0, 0, 0, 1, 0, Map.of("KR", 5)).valueInCopper());
    }

    @Test
    void converter_writesNothingForEmptyCoinsAndReadsThemBack() {
        final CoinCountsConverter converter = new CoinCountsConverter();
        assertEquals(null, converter.convertToDatabaseColumn(Map.of()));
        assertEquals(Map.of("HE", 2, "KR", 1), converter.convertToEntityAttribute(
                converter.convertToDatabaseColumn(Map.of("KR", 1, "HE", 2))));
    }
}
