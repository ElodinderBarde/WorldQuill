package ch.Elodin.RealmQuill.slices.quest.usecase;

/** Rule for the money reward of a quest: copper pieces, not negative; 0 means no reward. */
public final class QuestReward {

    private QuestReward() {
    }

    public static Integer copper(Integer copper) {
        if (copper == null || copper == 0) {
            return null;
        }
        if (copper < 0) {
            throw new IllegalArgumentException("Die Belohnung darf nicht negativ sein.");
        }
        return copper;
    }
}
