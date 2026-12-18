package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Battlemap;
import ch.Elodin.RealmQuill.slices.world.entity.City;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.Site;
import ch.Elodin.RealmQuill.slices.world.entity.SiteType;
import ch.Elodin.RealmQuill.slices.world.entity.Village;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PlaceNestingTest {

    private static Location city(int id) {
        final Location location = new Location();
        location.setId(id);
        location.setCity(new City());
        return location;
    }

    private static Location village(int id) {
        final Location location = new Location();
        location.setId(id);
        location.setVillage(new Village());
        return location;
    }

    private static Location site(int id, SiteType type, Location parent) {
        final Site site = new Site();
        site.setSiteType(type);
        final Location location = new Location();
        location.setId(id);
        location.setSite(site);
        location.setParentLocation(parent);
        return location;
    }

    private static String failure(Location child, Location parent, List<Location> locations) {
        return assertThrows(IllegalArgumentException.class, () -> PlaceNesting.requireAllowed(child, parent, locations))
                .getMessage();
    }

    @Test
    void typedSite_belongsToCityVillageOrFirstLevelSubPlace() {
        final Location city = city(1);
        final Location mine = site(2, SiteType.MINE, city);
        final Location hamlet = site(3, SiteType.HAMLET, null);
        final List<Location> locations = List.of(city, mine, hamlet);

        assertDoesNotThrow(() -> PlaceNesting.requireAllowed(hamlet, city, locations));
        assertDoesNotThrow(() -> PlaceNesting.requireAllowed(hamlet, village(4), locations));
        assertDoesNotThrow(() -> PlaceNesting.requireAllowed(hamlet, mine, locations));
    }

    @Test
    void citiesVillagesAndSitesWithoutType_stayIndependent() {
        final Location city = city(1);
        assertEquals(PlaceNesting.ONLY_TYPED_SITES, failure(village(2), city, List.of()));
        assertEquals(PlaceNesting.ONLY_TYPED_SITES, failure(site(3, null, null), city, List.of()));
    }

    @Test
    void parent_isNoBattlemapAndNoIndependentSite() {
        final Location battlemap = new Location();
        battlemap.setId(5);
        battlemap.setBattlemap(new Battlemap());
        final Location hamlet = site(3, SiteType.HAMLET, null);
        assertEquals(PlaceNesting.PARENT_KINDS, failure(site(2, SiteType.MINE, null), battlemap, List.of()));
        assertEquals(PlaceNesting.PARENT_KINDS, failure(site(2, SiteType.MINE, null), hamlet, List.of()));
        assertEquals(PlaceNesting.PARENT_KINDS, failure(site(2, SiteType.MINE, null), null, List.of()));
    }

    @Test
    void thirdLevel_isRefused() {
        final Location city = city(1);
        final Location mine = site(2, SiteType.MINE, city);
        final Location crossroads = site(3, SiteType.CROSSROADS, mine);
        final Location hermitage = site(4, SiteType.HERMITAGE, null);

        assertEquals(PlaceNesting.PARENT_KINDS, failure(hermitage, crossroads, List.of(city, mine, crossroads, hermitage)));
    }

    @Test
    void subPlaceWithSubPlaces_onlyBelowCityOrVillage() {
        final Location city = city(1);
        final Location mine = site(2, SiteType.MINE, city);
        final Location hamlet = site(3, SiteType.HAMLET, null);
        final Location crossroads = site(4, SiteType.CROSSROADS, hamlet);
        final List<Location> locations = List.of(city, mine, hamlet, crossroads);

        assertEquals(PlaceNesting.TOO_DEEP, failure(hamlet, mine, locations));
        assertDoesNotThrow(() -> PlaceNesting.requireAllowed(hamlet, city, locations));
    }

    @Test
    void cycle_isRefused() {
        final Location city = city(1);
        final Location mine = site(2, SiteType.MINE, city);
        assertEquals(PlaceNesting.NO_CYCLE, failure(mine, mine, List.of(city, mine)));
    }

    @Test
    void detach_andTypeRemoval_keepTheRules() {
        final Location city = city(1);
        final Location mine = site(2, SiteType.MINE, city);
        final Location crossroads = site(3, SiteType.CROSSROADS, mine);
        final List<Location> locations = List.of(city, mine, crossroads);

        assertThrows(IllegalArgumentException.class, () -> PlaceNesting.requireDetachable(mine, locations));
        assertDoesNotThrow(() -> PlaceNesting.requireDetachable(crossroads, locations));
        assertThrows(IllegalArgumentException.class, () -> PlaceNesting.requireTypeKept(crossroads));
        assertDoesNotThrow(() -> PlaceNesting.requireTypeKept(site(4, SiteType.MINE, null)));
    }
}
