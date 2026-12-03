package ch.Elodin.RealmQuill.core.usecase.gamelog;

/**
 * Port for automatic game log entries. The slices report what happened; the game log slice stores it.
 * Runs in the transaction of the caller: an action that rolls back leaves no entry.
 */
public interface GameLog {

    /** campaignId: world of the action, null if unknown. Text longer than the limit is shortened. */
    void record(GameLogKind kind, String text, Integer campaignId);
}
