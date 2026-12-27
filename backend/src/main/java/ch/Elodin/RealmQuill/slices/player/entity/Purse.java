package ch.Elodin.RealmQuill.slices.player.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Embeddable;

import java.util.Map;
import java.util.TreeMap;
import java.util.stream.IntStream;

/**
 * Coins of a character or of a party (group cash). No coin is negative.
 * The value in copper pieces (1 pp = 10 gp = 20 ep = 100 sp = 1000 cp) is only for display and sorting.
 * custom holds the coins of the own units of a world (code -> count, see CurrencyUnit); units with 0 coins are left out.
 * Its value needs the unit definition of the world, so valueInCopper counts the D&D coins only.
 */
@Embeddable
public record Purse(
        @Column(name = "copper", nullable = false) int copper,
        @Column(name = "silver", nullable = false) int silver,
        @Column(name = "electrum", nullable = false) int electrum,
        @Column(name = "gold", nullable = false) int gold,
        @Column(name = "platinum", nullable = false) int platinum,
        @Convert(converter = CoinCountsConverter.class) @Column(name = "custom_coins") Map<String, Integer> custom) {

    private static final int COPPER_PER_SILVER = 10;
    private static final int COPPER_PER_ELECTRUM = 50;
    private static final int COPPER_PER_GOLD = 100;
    private static final int COPPER_PER_PLATINUM = 1000;
    public static final int MAX_CODE_LENGTH = 6;

    public static final Purse EMPTY = new Purse(0, 0, 0, 0, 0);

    public Purse {
        if (IntStream.of(copper, silver, electrum, gold, platinum).anyMatch(coins -> coins < 0)) {
            throw new IllegalArgumentException("Muenzen duerfen nicht negativ sein.");
        }
        custom = cleaned(custom);
    }

    public Purse(int copper, int silver, int electrum, int gold, int platinum) {
        this(copper, silver, electrum, gold, platinum, Map.of());
    }

    public long valueInCopper() {
        return copper + (long) silver * COPPER_PER_SILVER + (long) electrum * COPPER_PER_ELECTRUM
                + (long) gold * COPPER_PER_GOLD + (long) platinum * COPPER_PER_PLATINUM;
    }

    private static Map<String, Integer> cleaned(Map<String, Integer> coins) {
        final Map<String, Integer> result = new TreeMap<>();
        if (coins == null) {
            return Map.of();
        }
        coins.forEach((code, count) -> {
            if (code == null || code.isBlank() || code.trim().length() > MAX_CODE_LENGTH) {
                throw new IllegalArgumentException("Unbekannte Muenze „" + code + "“.");
            }
            if (count != null && count < 0) {
                throw new IllegalArgumentException("Muenzen duerfen nicht negativ sein.");
            }
            if (count != null && count > 0) {
                result.put(code.trim(), count);
            }
        });
        return Map.copyOf(result);
    }
}
