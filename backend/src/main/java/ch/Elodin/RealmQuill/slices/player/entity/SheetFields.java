package ch.Elodin.RealmQuill.slices.player.entity;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** Rules for the fields of a free character sheet; returns them trimmed. */
public final class SheetFields {

    public static final int MAX_FIELDS = 200;
    public static final int MAX_SECTION_LENGTH = 60;
    public static final int MAX_NAME_LENGTH = 60;
    public static final int MAX_VALUE_LENGTH = 500;

    private SheetFields() {
    }

    public static List<SheetField> validated(List<SheetField> fields) {
        if (fields == null) {
            return List.of();
        }
        if (fields.size() > MAX_FIELDS) {
            throw new IllegalArgumentException("Ein Charakterbogen hat höchstens " + MAX_FIELDS + " Felder.");
        }
        final List<SheetField> cleaned = fields.stream().map(SheetFields::cleaned).toList();
        // Formulas name other fields, so a name must be unique.
        final Set<String> names = new HashSet<>();
        cleaned.forEach(field -> {
            if (!names.add(field.name().toLowerCase(Locale.ROOT))) {
                throw new IllegalArgumentException("Das Feld „" + field.name() + "“ kommt zweimal vor.");
            }
        });
        return cleaned;
    }

    private static SheetField cleaned(SheetField field) {
        if (field == null) {
            throw new IllegalArgumentException("Ein Feld ist leer.");
        }
        final String section = trimmed(field.section());
        final String name = trimmed(field.name());
        final String value = trimmed(field.value());
        if (name.isEmpty() || name.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Ein Feldname hat 1 bis " + MAX_NAME_LENGTH + " Zeichen.");
        }
        if (section.length() > MAX_SECTION_LENGTH) {
            throw new IllegalArgumentException("Ein Abschnitt hat höchstens " + MAX_SECTION_LENGTH + " Zeichen.");
        }
        if (value.length() > MAX_VALUE_LENGTH) {
            throw new IllegalArgumentException("Der Wert von „" + name + "“ hat höchstens " + MAX_VALUE_LENGTH + " Zeichen.");
        }
        return new SheetField(section, name, value);
    }

    private static String trimmed(String text) {
        return text == null ? "" : text.trim();
    }
}
