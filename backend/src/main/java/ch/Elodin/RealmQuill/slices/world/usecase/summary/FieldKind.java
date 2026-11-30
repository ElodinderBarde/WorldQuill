package ch.Elodin.RealmQuill.slices.world.usecase.summary;

/** Input of a summary field: free text, number, choice from options, or only shown. */
public enum FieldKind {
    TEXT,
    NUMBER,
    SELECT,
    READONLY
}
