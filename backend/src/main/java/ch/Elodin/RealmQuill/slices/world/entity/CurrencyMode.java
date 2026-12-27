package ch.Elodin.RealmQuill.slices.world.entity;

/** How a world shows prices. The stored price is always in copper pieces. */
public enum CurrencyMode {
    /** Copper, silver, gold and platinum pieces ("2 GM 5 SM"). */
    COINS,
    /** Gold pieces only, with decimals ("2,5 GM"). */
    GOLD_ONLY,
    /** Own units of the world (Campaign.currencyUnits), each with a value in copper pieces. */
    CUSTOM
}
