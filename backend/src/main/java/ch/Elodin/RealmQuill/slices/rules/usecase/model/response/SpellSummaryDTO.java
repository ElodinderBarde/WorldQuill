package ch.Elodin.RealmQuill.slices.rules.usecase.model.response;

import java.util.List;

/** List row of a spell, without the text. */
public record SpellSummaryDTO(int id, String nameDe, String nameEn, int level, String school, List<String> classes,
                              boolean concentration, boolean ritual) {
}
