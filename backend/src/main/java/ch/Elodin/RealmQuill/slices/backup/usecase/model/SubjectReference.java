package ch.Elodin.RealmQuill.slices.backup.usecase.model;

import java.util.Map;
import java.util.Optional;

/**
 * Reference whose target table depends on the value of a type column, e.g. gallery_image.subject_id with subject
 * CLAN_CREST (a clan) or LOCATION_MAP (a place). Types without an entry point to shared rows (MONSTER) and keep their value.
 */
public record SubjectReference(String column, String typeColumn, Map<String, String> tableByType) {

    public SubjectReference {
        tableByType = Map.copyOf(tableByType);
    }

    public Optional<String> tableFor(Object type) {
        return Optional.ofNullable(type).map(String::valueOf).map(tableByType::get);
    }
}
