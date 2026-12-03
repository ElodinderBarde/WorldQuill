package ch.Elodin.RealmQuill.slices.theme.usecase.standard;

import java.util.Map;

/**
 * Standard theme for the frontend. backgroundPath: API path of the stored background image (with version for
 * the browser cache); null while there is no stored copy, then the link in the values applies.
 */
public record StandardThemeDTO(Integer id, String name, Map<String, String> values, String backgroundPath) {
}
