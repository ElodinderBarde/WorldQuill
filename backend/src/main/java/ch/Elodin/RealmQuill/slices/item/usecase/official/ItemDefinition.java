package ch.Elodin.RealmQuill.slices.item.usecase.official;

import java.math.BigDecimal;

/**
 * Entry of items.json (built by tools/srd). rarity: key of EnumRarity or null. header: line under the name (category
 * of a magic item, group of a table row, price text of an equipment entry). details: values of a table row.
 */
public record ItemDefinition(String nameDe, String nameEn, String itemType, String rarity, boolean attunement,
                             boolean magic, Integer priceCopper, BigDecimal weightKg, String header, String details,
                             String text, int page) {
}
