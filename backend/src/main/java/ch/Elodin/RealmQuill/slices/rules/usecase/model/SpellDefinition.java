package ch.Elodin.RealmQuill.slices.rules.usecase.model;

import java.util.List;

/** Entry of resources/srd/spells.json. */
public record SpellDefinition(String nameDe, String nameEn, int level, String school, List<String> classes, String header,
                              String castingTime, String range, String components, String duration,
                              boolean concentration, boolean ritual, String text, int page) implements RuleDefinition {
}
