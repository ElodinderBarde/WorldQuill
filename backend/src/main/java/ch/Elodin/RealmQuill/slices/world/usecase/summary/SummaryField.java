package ch.Elodin.RealmQuill.slices.world.usecase.summary;

import java.util.List;

/** One line of the summary above a note (like the properties of an Obsidian note). value "" = empty. */
public record SummaryField(String key, String label, FieldKind kind, String value, List<SummaryOption> options) {

    public static SummaryField readOnly(String key, String label, String value) {
        return new SummaryField(key, label, FieldKind.READONLY, value, List.of());
    }

    public static SummaryField text(String key, String label, String value) {
        return new SummaryField(key, label, FieldKind.TEXT, value, List.of());
    }

    public static SummaryField number(String key, String label, Integer value) {
        return new SummaryField(key, label, FieldKind.NUMBER, value == null ? "" : value.toString(), List.of());
    }

    /** Price in copper pieces; the client shows and reads it in the currency of the world. */
    public static SummaryField price(String key, String label, Integer copper) {
        return new SummaryField(key, label, FieldKind.PRICE, copper == null ? "" : copper.toString(), List.of());
    }

    public static SummaryField select(String key, String label, String value, List<SummaryOption> options) {
        return new SummaryField(key, label, FieldKind.SELECT, value, options);
    }
}
