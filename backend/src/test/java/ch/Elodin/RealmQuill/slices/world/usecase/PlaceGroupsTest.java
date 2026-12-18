package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.SiteType;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.LocationRow;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class PlaceGroupsTest {

    private static final int FACTION_ID = 1;
    private static final int RELIGION_ID = 2;
    private static final Map<Integer, String> FACTIONS = Map.of(FACTION_ID, "Konföderation");

    private static final LocationRow CITY = new LocationRow(1, 10, "Zeta", null, null, null, null,
            null, null, null, null, FACTION_ID);
    private static final LocationRow VILLAGE = new LocationRow(2, null, null, null, 20, "Alpha", null,
            null, null, null, null, FACTION_ID);
    private static final LocationRow HAMLET = new LocationRow(3, null, null, null, null, null, null,
            30, "Hofstatt", null, null, FACTION_ID, null, null, null, null, SiteType.HAMLET);
    private static final LocationRow MINE = new LocationRow(4, null, null, null, null, null, null,
            31, "Stollen", null, null, FACTION_ID, null, null, null, null, SiteType.MINE);
    private static final LocationRow WITHOUT_FACTION = new LocationRow(5, null, null, null, 21, "Beta", null,
            null, null, null, null, null);
    private static final LocationRow OF_RELIGION = new LocationRow(6, 11, "Tempelstadt", null, null, null, null,
            null, null, null, null, RELIGION_ID);
    private static final LocationRow BATTLEMAP = new LocationRow(7, null, null, null, null, null, null,
            null, null, null, null, FACTION_ID, 40, "Taverne", null, 1);

    @Test
    void label_namesFactionAndKind_battlemapsHaveOneGroup() {
        assertEquals("Konföderation · Städte", PlaceGroups.label(CITY, FACTIONS));
        assertEquals("Konföderation · Dörfer", PlaceGroups.label(VILLAGE, FACTIONS));
        assertEquals("Konföderation · Weiler", PlaceGroups.label(HAMLET, FACTIONS));
        assertEquals("Konföderation · Andere Orte", PlaceGroups.label(MINE, FACTIONS));
        assertEquals("Ohne Fraktion · Dörfer", PlaceGroups.label(WITHOUT_FACTION, FACTIONS));
        assertEquals("Ohne Fraktion · Städte", PlaceGroups.label(OF_RELIGION, FACTIONS), "a religion rules no places");
        assertEquals("Battlemaps", PlaceGroups.label(BATTLEMAP, FACTIONS));
    }

    @Test
    void sorted_factionsByKind_thenWithoutFaction_thenBattlemaps() {
        final List<LocationRow> sorted = PlaceGroups.sorted(
                List.of(BATTLEMAP, WITHOUT_FACTION, MINE, HAMLET, OF_RELIGION, VILLAGE, CITY), FACTIONS, LocationRow::name);

        assertEquals(List.of("Zeta", "Alpha", "Hofstatt", "Stollen", "Tempelstadt", "Beta", "Taverne"),
                sorted.stream().map(LocationRow::name).toList());
    }

    @Test
    void subPlace_standsInTheGroupOfItsCity_rightAfterIt_withItsPath() {
        final LocationRow mineOfCity = new LocationRow(8, null, null, null, null, null, null,
                32, "Erzgrube", null, null, FACTION_ID, null, null, null, CITY.locationId(), SiteType.MINE);
        final LocationRow crossroadsOfMine = new LocationRow(9, null, null, null, null, null, null,
                33, "Kreuzweg", null, null, FACTION_ID, null, null, null, mineOfCity.locationId(), SiteType.CROSSROADS);
        final Map<Integer, LocationRow> byId = Map.of(CITY.locationId(), CITY, VILLAGE.locationId(), VILLAGE,
                mineOfCity.locationId(), mineOfCity, crossroadsOfMine.locationId(), crossroadsOfMine);

        final List<LocationRow> sorted = PlaceGroups.sorted(List.of(crossroadsOfMine, VILLAGE, mineOfCity, CITY),
                FACTIONS, LocationRow::name, byId);

        assertEquals(List.of("Zeta", "Erzgrube", "Kreuzweg", "Alpha"), sorted.stream().map(LocationRow::name).toList());
        assertEquals("Konföderation · Städte", PlaceGroups.label(crossroadsOfMine, FACTIONS, byId));
        assertEquals("Zeta › Erzgrube › Kreuzweg", PlaceGroups.pathOf(crossroadsOfMine, byId, LocationRow::name));
        assertEquals("Taverne", PlaceGroups.pathOf(BATTLEMAP, byId, LocationRow::name), "a battlemap is no sub-place");
    }
}
