package ch.Elodin.RealmQuill.slices.world.entity;

/**
 * One unit of an own currency, for example "KR" = "Krone" = 100 copper pieces.
 * copper connects the unit with the stored prices (always copper pieces).
 */
public record CurrencyUnit(String code, String name, int copper) {
}
