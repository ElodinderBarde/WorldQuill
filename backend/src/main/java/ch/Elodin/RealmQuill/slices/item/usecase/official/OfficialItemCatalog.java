package ch.Elodin.RealmQuill.slices.item.usecase.official;

import ch.Elodin.RealmQuill.core.entity.OfficialRules;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalog;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialEntry;
import ch.Elodin.RealmQuill.slices.item.entity.EnumRarity;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemGateway;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** {@link OfficialCatalog} for items.json: one catalog item per entry. */
public class OfficialItemCatalog implements OfficialCatalog<ItemDefinition, Item> {

    private static final String ATTUNED = "Y";
    private static final String NOT_ATTUNED = "N";
    // Key prefix of the equipment entries: their header is the price text, the price is already in priceCopper.
    private static final String EQUIPMENT_PREFIX = "gear-";
    private static final String DETAILS_SEPARATOR = "; ";

    private final ItemGateway items;

    public OfficialItemCatalog(ItemGateway items) {
        this.items = items;
    }

    @Override
    public List<Item> stored() {
        return items.findOfficial();
    }

    @Override
    public String keyOf(Item item) {
        return item.getSrdKey();
    }

    @Override
    public String hashOf(Item item) {
        return item.getContentHash();
    }

    @Override
    public Item create() {
        return new Item();
    }

    @Override
    public void write(OfficialEntry<ItemDefinition> entry, Item item) {
        final ItemDefinition definition = entry.content();
        item.setSrdKey(entry.key());
        item.setContentHash(entry.contentHash());
        item.setItemName(definition.nameDe());
        item.setNameEn(definition.nameEn());
        item.setItemType(definition.itemType());
        // The catalog and the shop presets use the German label ("Selten"), not the key of the file.
        item.setRarity(EnumRarity.toLabel(definition.rarity()));
        item.setAttunement(definition.attunement() ? ATTUNED : NOT_ATTUNED);
        item.setPriceCopper(definition.priceCopper());
        item.setWeightKg(definition.weightKg());
        item.setDetails(details(entry.key(), definition));
        item.setDescription(blankToNull(definition.text()));
        item.setSourceBook(OfficialRules.SOURCE_NAME);
        item.setPage1(definition.page());
        items.save(item);
    }

    /** Rows of items that left the file stay: shops and inventories may refer to them. */
    @Override
    public void retire(Item item) {
        // Intentionally empty, see Javadoc. OfficialCatalogSync counts the row for the log.
    }

    /** Header and table values in one line, for example "Einfache Nahkampfwaffen; Schaden: 1W6 Hieb; ...". */
    private String details(String key, ItemDefinition definition) {
        final String header = key.startsWith(EQUIPMENT_PREFIX) ? null : definition.header();
        return blankToNull(Stream.of(header, definition.details()).filter(Objects::nonNull).map(String::strip)
                .filter(part -> !part.isEmpty()).collect(Collectors.joining(DETAILS_SEPARATOR)));
    }

    private static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.strip();
    }
}
