package ch.Elodin.RealmQuill.slices.player.usecase.model.request;

/**
 * Ability or action of a character added or changed on the page.
 * kind: ActionKind (null = OTHER); ruleRef: entry of the official rules ("spell:12"); damageType: DamageType code.
 */
public record AbilityRequest(String kind, String name, String description, String ruleRef, Integer attackBonus,
                             String damageDice, String damageType) {
}
