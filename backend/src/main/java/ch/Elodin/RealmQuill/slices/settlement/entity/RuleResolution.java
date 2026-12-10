package ch.Elodin.RealmQuill.slices.settlement.entity;

import java.util.List;

/**
 * Result of the rule check for one place.
 *
 * @param shops            required shop types, highest priority first
 * @param forbiddenTypeIds shop types the place must not get
 * @param specialNotes     free text of the fitting rules ("Regelname: Text")
 * @param appliedRules     names of all fitting rules
 * @param conflicts        German messages for the user, e.g. one rule demands what another forbids
 */
public record RuleResolution(List<RequiredShop> shops, List<Long> forbiddenTypeIds, List<String> specialNotes,
                             List<String> appliedRules, List<String> conflicts) {

    /** Combined requirement of one shop type. minCount is at least the number of fixed names. */
    public record RequiredShop(long shopTypeId, int minCount, List<String> fixedNames, List<String> ruleNames) {
    }
}
