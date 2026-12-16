package ch.Elodin.RealmQuill.slices.item.usecase.model;

import ch.Elodin.RealmQuill.slices.item.entity.Item;

import java.util.Map;

/**
 * Own names, rarities and notes of one user: his value where he set one, else the catalog value.
 *
 * @param byItem item id to the own values of the user
 */
public record ItemCustoms(Map<Integer, Custom> byItem) {

    /** No own values: every item shows the catalog. */
    public static final ItemCustoms NONE = new ItemCustoms(Map.of());

    private static final Custom EMPTY = new Custom(null, null, null);

    /** Own values of one item; null = the catalog value applies (name, rarity) or no note. */
    public record Custom(String name, String rarity, String note) {
    }

    public ItemCustoms {
        byItem = Map.copyOf(byItem);
    }

    public String nameOf(Item item) {
        final String name = custom(item).name();
        return name != null ? name : item.getItemName();
    }

    public String rarityOf(Item item) {
        final String rarity = custom(item).rarity();
        return rarity != null ? rarity : item.getRarity();
    }

    public String noteOf(Item item) {
        return custom(item).note();
    }

    public boolean hasOwnName(Item item) {
        return custom(item).name() != null;
    }

    public boolean hasOwnRarity(Item item) {
        return custom(item).rarity() != null;
    }

    private Custom custom(Item item) {
        return byItem.getOrDefault(item.getId(), EMPTY);
    }
}
