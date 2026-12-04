package ch.Elodin.RealmQuill.slices.item.usecase.official;

import ch.Elodin.RealmQuill.core.entity.OfficialRules;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialEntry;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemGateway;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

class OfficialItemCatalogTest {

    private static final int PAGE = 102;
    private static final int HANDAXE_COPPER = 500;
    private static final int VIAL_COPPER = 100;

    private final ItemGateway items = mock(ItemGateway.class);
    private final OfficialItemCatalog catalog = new OfficialItemCatalog(items);

    @Test
    void write_tableRow_headerAndValuesInDetails() {
        final Item item = catalog.create();

        catalog.write(new OfficialEntry<>("table-handaxe", "hash", new ItemDefinition("Beil", "Handaxe", "Waffe", null,
                false, false, HANDAXE_COPPER, BigDecimal.ONE, "Einfache Nahkampfwaffen", "Schaden: 1W6 Hieb; Kosten: 5 GM",
                "", PAGE)), item);

        assertEquals("Beil", item.getItemName());
        assertEquals("Handaxe", item.getNameEn());
        assertEquals("table-handaxe", item.getSrdKey());
        assertEquals("hash", item.getContentHash());
        assertEquals("Waffe", item.getItemType());
        assertEquals(HANDAXE_COPPER, item.getPriceCopper());
        assertEquals(BigDecimal.ONE, item.getWeightKg());
        assertEquals("Einfache Nahkampfwaffen; Schaden: 1W6 Hieb; Kosten: 5 GM", item.getDetails());
        assertNull(item.getDescription(), "an empty text is no description");
        assertNull(item.getRarity());
        assertEquals("N", item.getAttunement());
        assertEquals(OfficialRules.SOURCE_NAME, item.getSourceBook());
        assertEquals(PAGE, item.getPage1());
        verify(items).save(item);
    }

    @Test
    void write_magicItem_germanRarityLabelAndAttunement() {
        final Item item = catalog.create();

        catalog.write(new OfficialEntry<>("magic-cloak", "hash", new ItemDefinition("Umhang des Schutzes",
                "Cloak of Protection", "Wundersamer Gegenstand", "very_rare", true, true, null, null,
                "Wundersamer Gegenstand, sehr selten (erfordert Einstimmung)", "", " Du erhältst +1 auf RK. ", PAGE)),
                item);

        assertEquals("Sehr selten", item.getRarity(), "the catalog and the shop presets use the German label");
        assertEquals("Y", item.getAttunement());
        assertEquals("Wundersamer Gegenstand, sehr selten (erfordert Einstimmung)", item.getDetails());
        assertEquals("Du erhältst +1 auf RK.", item.getDescription());
        assertNull(item.getPriceCopper());
    }

    @Test
    void write_equipment_headerIsThePriceAndNoDetail() {
        final Item item = catalog.create();

        catalog.write(new OfficialEntry<>("gear-vial", "hash", new ItemDefinition("Phiole", "Vial",
                "Abenteurerausrüstung", null, false, false, VIAL_COPPER, null, "1 GM", "",
                "\n\nEine Phiole fasst bis zu 120 Milliliter.", PAGE)), item);

        assertNull(item.getDetails());
        assertEquals("Eine Phiole fasst bis zu 120 Milliliter.", item.getDescription());
    }

    @Test
    void write_artifact_hasTheGermanLabel() {
        final Item item = catalog.create();

        catalog.write(new OfficialEntry<>("magic-orb", "hash", new ItemDefinition("Kugel", "Orb", "Wundersamer Gegenstand",
                "artifact", true, true, null, null, "", "", "Text", PAGE)), item);

        assertEquals("Artefakt", item.getRarity());
    }

    @Test
    void retire_keepsTheRow() {
        final Item item = catalog.create();

        catalog.retire(item);

        verifyNoInteractions(items);
    }
}
