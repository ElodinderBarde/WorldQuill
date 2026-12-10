package ch.Elodin.RealmQuill.slices.settlement.entity;

/**
 * One condition of a rule. Conditions with the same field are alternatives (OR), different fields must all fit (AND).
 * Example: PLACE_KIND=CITY, FACTION=3.
 */
public record RuleCondition(ConditionField field, String value) {
}
