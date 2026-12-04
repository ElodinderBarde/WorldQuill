package ch.Elodin.RealmQuill.slices.rules.usecase.model;

/** Entry of resources/srd/class-features.json. */
public record ClassFeatureDefinition(String nameDe, String nameEn, String className, String subclassDe, String subclassEn,
                                     int level, String text, int page) implements RuleDefinition {
}
