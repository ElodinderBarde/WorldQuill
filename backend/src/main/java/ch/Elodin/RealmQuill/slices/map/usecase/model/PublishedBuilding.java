package ch.Elodin.RealmQuill.slices.map.usecase.model;

/**
 * Building stamp of a live map. x, y: share of the map (0 ... 1), as the markers of the place map use them.
 * shopName: name for the new shop of the building (fixed name of a settlement rule or typed in the editor); null:
 * the name generator decides.
 */
public record PublishedBuilding(String elementId, String assetName, String flag, double x, double y, String shopName) {

    /** Same limit as a fixed name of a settlement rule (SettlementRuleRules.MAX_FIXED_NAME_LENGTH). */
    public static final int MAX_SHOP_NAME_LENGTH = 80;

    public PublishedBuilding(String elementId, String assetName, String flag, double x, double y) {
        this(elementId, assetName, flag, x, y, null);
    }
}
