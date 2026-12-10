package ch.Elodin.RealmQuill.slices.settlement.entity;

/** How a rule combines with the other rules that fit the same place. */
public enum RuleMode {
    /** Adds its requirements to the other rules ("neben den Regeln"). */
    ADD,
    /** Replaces the other rules for the shop types that it names ("über den Regeln"). */
    OVERRIDE
}
