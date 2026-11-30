package ch.Elodin.RealmQuill.slices.theme.usecase;

import java.util.Map;

/** Theme values to text (JSON) and back. */
public interface ThemeValuesCodec {

    String write(Map<String, String> values);

    Map<String, String> read(String text);
}
