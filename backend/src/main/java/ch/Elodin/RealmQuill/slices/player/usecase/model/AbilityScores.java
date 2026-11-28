package ch.Elodin.RealmQuill.slices.player.usecase.model;

/** The six ability scores. */
public record AbilityScores(int strength, int dexterity, int constitution, int intelligence, int wisdom, int charisma) {

    private static final int AVERAGE_SCORE = 10;
    private static final int SCORE_PER_MODIFIER_STEP = 2;

    /** Modifier of a score: (score - 10) / 2, rounded down. */
    public static int modifierOf(int score) {
        return Math.floorDiv(score - AVERAGE_SCORE, SCORE_PER_MODIFIER_STEP);
    }
}
