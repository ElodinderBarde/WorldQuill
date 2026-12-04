package ch.Elodin.RealmQuill.slices.rules.usecase.model;

/** Fields that every entry of the rules files has (spells, feats, class features, origins). */
public interface RuleDefinition {

    String nameDe();

    String nameEn();

    String text();

    int page();
}
