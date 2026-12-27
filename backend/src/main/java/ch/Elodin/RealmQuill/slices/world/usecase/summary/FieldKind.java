package ch.Elodin.RealmQuill.slices.world.usecase.summary;

/** Input of a summary field: free text, number, price in copper, choice from options, or only shown. */
public enum FieldKind {
    TEXT,
    NUMBER,
    PRICE,
    SELECT,
    READONLY
}
