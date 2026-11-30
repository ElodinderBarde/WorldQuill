package ch.Elodin.RealmQuill.slices.reputation.entity;

import java.util.Arrays;
import java.util.Comparator;

/** Named standing for a reputation value (-1000..1000); each tier starts at its lower limit. */
public enum ReputationTier {
    HATED(Reputation.MIN_AMOUNT),
    HOSTILE(-599),
    NEUTRAL(-199),
    FRIENDLY(200),
    HONORED(600),
    REVERED(900);

    private final int lowerLimit;

    ReputationTier(int lowerLimit) {
        this.lowerLimit = lowerLimit;
    }

    public static ReputationTier of(int amount) {
        return Arrays.stream(values())
                .filter(tier -> amount >= tier.lowerLimit)
                .max(Comparator.comparingInt(tier -> tier.lowerLimit))
                .orElse(HATED);
    }
}
