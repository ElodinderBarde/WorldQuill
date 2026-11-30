package ch.Elodin.RealmQuill.slices.theme.usecase;

import java.util.Map;

/** Own theme: id, name and the CSS values (only the keys that differ from the standard theme). */
public record ThemeDTO(Long id, String name, Map<String, String> values) {
}
