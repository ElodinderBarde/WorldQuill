package ch.Elodin.RealmQuill.core.usecase.official;

import java.util.List;

/** Port: the files of the official rules (resources/srd, built by tools/srd). */
public interface OfficialRulesSource {

    /**
     * The entries of one file in the order of the file.
     *
     * @throws IllegalStateException if the file is missing or not readable (a broken build, not a user error)
     */
    <T> List<OfficialEntry<T>> load(String fileName, Class<T> type);
}
