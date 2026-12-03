package ch.Elodin.RealmQuill.slices.theme.usecase.standard;

import java.util.List;

/** Port: the standard themes in their display order (now: files in the backend resources). */
public interface StandardThemeSource {

    List<StandardThemeDefinition> load();
}
