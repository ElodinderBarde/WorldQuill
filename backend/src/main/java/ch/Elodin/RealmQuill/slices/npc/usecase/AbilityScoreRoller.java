package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;

import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.stream.IntStream;

/** Ability score by the common table rule: roll four six-sided dice and add the three highest. */
@Component
public class AbilityScoreRoller {

    private static final int DICE_COUNT = 4;
    private static final int DICE_KEPT = 3;
    private static final int DIE_SIDES = 6;
    private static final int DIE_MIN = 1;

    private final RandomSelector randomSelector;

    public AbilityScoreRoller(RandomSelector randomSelector) {
        this.randomSelector = randomSelector;
    }

    public int roll() {
        return IntStream.generate(() -> randomSelector.between(DIE_MIN, DIE_SIDES))
                .limit(DICE_COUNT)
                .boxed()
                .sorted(Comparator.reverseOrder())
                .limit(DICE_KEPT)
                .mapToInt(Integer::intValue)
                .sum();
    }
}
