package ch.Elodin.RealmQuill.slices.rules.usecase.model;

/**
 * Spell, class feature or feat of the official rules as ability of a character.
 * ref: "spell:12", "feature:5" or "feat:3" (PlayerCharacterAction.ruleRef); kind: SPELL or FEATURE (ActionKind).
 */
public record RuleAbility(String ref, String kind, String nameDe, String nameEn, String subtitle, String text, int page) {
}
