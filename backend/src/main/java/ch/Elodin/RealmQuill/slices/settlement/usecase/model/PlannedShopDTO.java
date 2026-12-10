package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import java.util.List;

/**
 * Shop that the generator would create. source RULE: fixed name of a rule (no duplicate check);
 * GENERATED: generated name, unique in the world.
 */
public record PlannedShopDTO(long shopTypeId, String shopTypeName, String name, NameSource source,
                             List<String> ruleNames, List<String> positions) {

    public enum NameSource {
        RULE,
        GENERATED
    }
}
