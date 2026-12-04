package ch.Elodin.RealmQuill.slices.rules.usecase.model;

import ch.Elodin.RealmQuill.slices.rules.entity.FeatCategory;

/** Entry of resources/srd/feats.json. */
public record FeatDefinition(String nameDe, String nameEn, FeatCategory category, String header, String text, int page)
        implements RuleDefinition {
}
