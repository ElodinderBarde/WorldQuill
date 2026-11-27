package ch.Elodin.RealmQuill.core.usecase.random;

import java.util.List;
import java.util.Optional;
import java.util.random.RandomGenerator;

public class RandomSelector {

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
}
