package ch.Elodin.RealmQuill.slices.player.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.util.stream.IntStream;

/**
 * Coins of a character or of a party (group cash). No coin is negative.
 * The value in copper pieces (1 pp = 10 gp = 20 ep = 100 sp = 1000 cp) is only for display and sorting.
 */
@Embeddable
public record Purse(
        @Column(name = "copper", nullable = false) int copper,
        @Column(name = "silver", nullable = false) int silver,
        @Column(name = "electrum", nullable = false) int electrum,
        @Column(name = "gold", nullable = false) int gold,
        @Column(name = "platinum", nullable = false) int platinum) {

    private static final int COPPER_PER_SILVER = 10;
    private static final int COPPER_PER_ELECTRUM = 50;
    private static final int COPPER_PER_GOLD = 100;
    private static final int COPPER_PER_PLATINUM = 1000;

    public static final Purse EMPTY = new Purse(0, 0, 0, 0, 0);

    public Purse {
        if (IntStream.of(copper, silver, electrum, gold, platinum).anyMatch(coins -> coins < 0)) {
            throw new IllegalArgumentException("Muenzen duerfen nicht negativ sein.");
        }
    }

    public long valueInCopper() {
        return copper + (long) silver * COPPER_PER_SILVER + (long) electrum * COPPER_PER_ELECTRUM
                + (long) gold * COPPER_PER_GOLD + (long) platinum * COPPER_PER_PLATINUM;
    }
}
