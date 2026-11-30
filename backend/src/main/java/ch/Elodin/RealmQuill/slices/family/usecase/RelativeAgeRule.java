package ch.Elodin.RealmQuill.slices.family.usecase;

import ch.Elodin.RealmQuill.slices.family.entity.RelationType;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.RaceAges;

import org.springframework.stereotype.Component;

import java.util.Optional;

/**
 * Age range of a relative, derived from the age of the NPC and the age limits of its race.
 * One generation is the adult age of the race. The result is empty when the role is not possible,
 * for example a child of an NPC that is not adult yet.
 */
@Component
public class RelativeAgeRule {

    public record AgeRange(int min, int max) {
    }

    private static final int GENERATIONS_UP_TO_OLDEST_PARENT = 2;
    private static final int GENERATIONS_TO_GRANDPARENT = 2;
    private static final int GENERATIONS_UP_TO_OLDEST_GRANDPARENT = 4;
    private static final int HALF_GENERATION_DIVISOR = 2;

    public Optional<AgeRange> rangeFor(RelationType role, int sourceAge, RaceAges ages) {
        final int generation = ages.adultAge();
        final int halfGeneration = generation / HALF_GENERATION_DIVISOR;
        return switch (role) {
            case PARENT, PARENT_IN_LAW -> range(sourceAge + generation,
                    sourceAge + GENERATIONS_UP_TO_OLDEST_PARENT * generation, ages);
            case GRANDPARENT -> range(sourceAge + GENERATIONS_TO_GRANDPARENT * generation,
                    sourceAge + GENERATIONS_UP_TO_OLDEST_GRANDPARENT * generation, ages);
            case CHILD -> range(0, sourceAge - generation, ages);
            case CHILD_IN_LAW -> range(generation, sourceAge - generation, ages);
            case GRANDCHILD -> range(0, sourceAge - GENERATIONS_TO_GRANDPARENT * generation, ages);
            case SIBLING -> range(sourceAge - halfGeneration, sourceAge + halfGeneration, ages);
            case PARTNER, SIBLING_IN_LAW -> range(Math.max(generation, sourceAge - halfGeneration),
                    sourceAge + halfGeneration, ages);
        };
    }

    private Optional<AgeRange> range(int min, int max, RaceAges ages) {
        final int boundedMin = Math.max(0, min);
        final int boundedMax = Math.min(ages.maxAge(), max);
        return boundedMin <= boundedMax ? Optional.of(new AgeRange(boundedMin, boundedMax)) : Optional.empty();
    }
}
