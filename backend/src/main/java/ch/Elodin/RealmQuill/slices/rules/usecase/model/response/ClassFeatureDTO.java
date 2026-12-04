package ch.Elodin.RealmQuill.slices.rules.usecase.model.response;

/** subclassDe null: feature of the class itself. */
public record ClassFeatureDTO(int id, String nameDe, String nameEn, String className, String subclassDe,
                              String subclassEn, int level, String text, int page) {
}
