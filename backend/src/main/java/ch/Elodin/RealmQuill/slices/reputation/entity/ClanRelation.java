package ch.Elodin.RealmQuill.slices.reputation.entity;

/**
 * Relation between two clans. A reputation change with one clan spreads to the related clan with this share
 * (percent; negative = the opposite direction): who helps my ally helps me, who helps my enemy harms me.
 */
public enum ClanRelation {
    ALLY(50),
    FRIENDLY(25),
    NEUTRAL(0),
    RIVAL(-25),
    ENEMY(-50);

    private static final int PERCENT = 100;

    private final int sharePercent;

    ClanRelation(int sharePercent) {
        this.sharePercent = sharePercent;
    }

    public int sharePercent() {
        return sharePercent;
    }

    /** Change for the related clan, rounded toward zero (a change of 1 with an ally gives 0). */
    public int spread(int change) {
        return change * sharePercent / PERCENT;
    }
}
