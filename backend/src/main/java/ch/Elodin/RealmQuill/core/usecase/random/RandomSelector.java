package ch.Elodin.RealmQuill.core.usecase.random;

import java.util.List;
import java.util.Optional;
import java.util.random.RandomGenerator;

public class RandomSelector {

    private static final int PERCENT = 100;

    private final RandomGenerator randomGenerator;

    public RandomSelector(RandomGenerator randomGenerator) {
        this.randomGenerator = randomGenerator;
    }

    public <T> Optional<T> pickOne(List<T> candidates) {
        if (candidates.isEmpty()) {
            return Optional.empty();
        }
        return Optional.of(candidates.get(randomGenerator.nextInt(candidates.size())));
    }

    /** Random number from min to max, both included. */
    public int between(int min, int max) {
        if (max < min) {
            throw new IllegalArgumentException("Leerer Bereich: " + min + " bis " + max);
        }
        return min + randomGenerator.nextInt(max - min + 1);
    }

    /** true with the given chance in percent (0: never, 100: always). */
    public boolean chance(int percent) {
        return between(1, PERCENT) <= percent;
    }
}
