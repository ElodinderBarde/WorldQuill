package ch.Elodin.RealmQuill.slices.dashboard.entity;

/**
 * Figures of the dashboard. counted: the application counts the figure from its data (quests, game log, NPCs,
 * notes); the stored counters only correct it. Without counted the stored counters are the whole figure (manual or
 * from the combat tracker). perWorld false: the figure has no world (notes), it is always over all worlds.
 */
public enum DashboardFigure {
    QUESTS_ACTIVE(true, true),
    QUESTS_DONE(true, true),
    ENEMIES_DEFEATED(false, true),
    PLAYERS_DIED(false, true),
    SESSIONS(false, true),
    ITEMS_HANDED_OUT(true, true),
    MONSTERS_FOUGHT(false, true),
    NPCS_MET(true, true),
    NOTES(true, false),
    NOTE_WORDS(true, false);

    private final boolean counted;
    private final boolean perWorld;

    DashboardFigure(boolean counted, boolean perWorld) {
        this.counted = counted;
        this.perWorld = perWorld;
    }

    public boolean isCounted() {
        return counted;
    }

    public boolean isPerWorld() {
        return perWorld;
    }
}
