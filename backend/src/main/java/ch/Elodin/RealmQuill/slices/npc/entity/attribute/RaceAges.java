package ch.Elodin.RealmQuill.slices.npc.entity.attribute;

/**
 * Age limits of a race. Old rows of the race table can contain 0; then common values apply,
 * so that the generator can always compute an age.
 */
public record RaceAges(int adultAge, int maxAge) {

    private static final int DEFAULT_ADULT_AGE = 18;
    private static final int DEFAULT_MAX_AGE = 90;

    public static RaceAges of(Race race) {
        final int adult = race.getAdultAge() > 0 ? race.getAdultAge() : DEFAULT_ADULT_AGE;
        final int max = race.getMaxAge() > adult ? race.getMaxAge() : Math.max(DEFAULT_MAX_AGE, adult + 1);
        return new RaceAges(adult, max);
    }
}
