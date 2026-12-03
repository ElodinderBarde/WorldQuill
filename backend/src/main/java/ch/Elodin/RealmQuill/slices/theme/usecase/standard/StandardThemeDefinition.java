package ch.Elodin.RealmQuill.slices.theme.usecase.standard;

import java.util.Map;

/** One theme file of the source: display name and the CSS values (key = theme token). */
public record StandardThemeDefinition(String name, Map<String, String> values) {

    public StandardThemeDefinition {
        values = Map.copyOf(values);
    }
}
