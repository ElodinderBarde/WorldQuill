package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;

/**
 * The PDF of the official rules (German SRD 5.2.1). Part of the application and licensed CC-BY-4.0, so every user
 * may read it, unlike the source books.
 */
public interface OfficialRulesBook {

    SourceBookFile file();
}
