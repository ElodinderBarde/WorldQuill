package ch.Elodin.RealmQuill.core.entity;

import java.util.Arrays;
import java.util.Locale;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * Comparison key of a list entry: "Anna", " anna " and "ANNA" are the same entry.
 * Further parts (for example race and gender of a first name) keep entries of another context apart.
 */
public final class ListEntryKey {

    private static final String PART_SEPARATOR = "|";

    private ListEntryKey() {
    }

    public static String of(Object text, Object... context) {
        final String main = normalized(text);
        if (main.isEmpty()) {
            return "";
        }
        return main + Arrays.stream(context)
                .map(part -> PART_SEPARATOR + normalized(part))
                .collect(Collectors.joining());
    }

    private static String normalized(Object part) {
        return Objects.toString(part, "").trim().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }
}
