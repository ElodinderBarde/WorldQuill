package ch.Elodin.RealmQuill.slices.rules.usecase.model;

import ch.Elodin.RealmQuill.slices.rules.entity.OriginKind;

/** Entry of resources/srd/origins.json. */
public record OriginDefinition(String nameDe, String nameEn, OriginKind kind, String facts, String text, int page)
        implements RuleDefinition {
}
