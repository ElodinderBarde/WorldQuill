package ch.Elodin.RealmQuill.slices.settlement.entity;

import java.util.List;

/**
 * What a rule demands of one shop type: at least minCount shops, of which the fixedNames are given (e.g. the
 * three bookshops "Der Lernende", "Der Wissende", "Der Lesende"). Fixed names are exempt from the duplicate check:
 * every confederate city has its own Pontisbank. forbidden: the place must not get this shop type.
 */
public record ShopRequirement(long shopTypeId, int minCount, List<String> fixedNames, boolean forbidden) {

    public ShopRequirement {
        fixedNames = fixedNames == null ? List.of() : List.copyOf(fixedNames);
    }
}
