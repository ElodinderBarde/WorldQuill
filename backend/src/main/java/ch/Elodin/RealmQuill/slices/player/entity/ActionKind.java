package ch.Elodin.RealmQuill.slices.player.entity;

/** Kind of an entry in the action and ability overview of a player character. */
public enum ActionKind {
    ATTACK,
    ACTION,
    BONUS_ACTION,
    REACTION,
    /** Spell, mostly added from the official rules. */
    SPELL,
    /** Class feature, feat or trait. */
    FEATURE,
    OTHER
}
