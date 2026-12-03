package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.world.entity.FactionKind;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.City;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldEntryRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldMoveRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class WorldEntryInteractorTest {

    private static final int CAMPAIGN_ID = 1;
    private static final int CITY_ID = 4;
    private static final int FACTION_ID = 9;
    private static final int FOREIGN_FACTION_ID = 10;
    private static final int OTHER_CAMPAIGN_ID = 2;

    private final CampaignGateway campaignGateway = mock(CampaignGateway.class);
    private final LocationGateway locationGateway = mock(LocationGateway.class);
    private final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Shop, Integer> shopGateway = mock(EntityGateway.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Clan, Integer> clanGateway = mock(EntityGateway.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<City, Integer> cityGateway = mock(EntityGateway.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Faction, Integer> factionGateway = mock(EntityGateway.class);
    private final Faction faction = new Faction();
    private final MapMarkerGateway markerGateway = mock(MapMarkerGateway.class);
    private final EntityNoteUpdater noteUpdater = mock(EntityNoteUpdater.class);
    private final WorldEntryInteractor interactor = new WorldEntryInteractor(campaignGateway, locationGateway, catalog,
            new SettlementLocator(locationGateway), new NpcWorkplace(catalog), markerGateway, noteUpdater);
    private final Location cityLocation = new Location();

    @BeforeEach
    void setUp() {
        final Campaign campaign = new Campaign();
        campaign.setId(CAMPAIGN_ID);
        when(campaignGateway.getById(CAMPAIGN_ID)).thenReturn(campaign);
        final City city = new City();
        city.setId(CITY_ID);
        city.setCityName("Hafenstadt");
        cityLocation.setCity(city);
        when(locationGateway.findByCampaignId(CAMPAIGN_ID)).thenReturn(List.of(cityLocation));
        when(catalog.<Shop, Integer>gatewayFor(Shop.class)).thenReturn(shopGateway);
        when(catalog.<Clan, Integer>gatewayFor(Clan.class)).thenReturn(clanGateway);
        when(catalog.<City, Integer>gatewayFor(City.class)).thenReturn(cityGateway);
        when(shopGateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(cityGateway.findAll()).thenReturn(List.of(city));
        when(catalog.<Faction, Integer>gatewayFor(Faction.class)).thenReturn(factionGateway);
        faction.setId(FACTION_ID);
        faction.setCampaign(campaign);
        when(factionGateway.getById(FACTION_ID)).thenReturn(faction);
        final Campaign otherCampaign = new Campaign();
        otherCampaign.setId(OTHER_CAMPAIGN_ID);
        final Faction foreign = new Faction();
        foreign.setId(FOREIGN_FACTION_ID);
        foreign.setCampaign(otherCampaign);
        when(factionGateway.getById(FOREIGN_FACTION_ID)).thenReturn(foreign);
    }

    @Test
    void settlementMovesIntoFactionAndOutAgain() {
        interactor.move(CAMPAIGN_ID, WorldNodeType.CITY, CITY_ID, new WorldMoveRequest(WorldNodeType.FACTION, FACTION_ID));
        assertSame(faction, cityLocation.getFaction());

        interactor.move(CAMPAIGN_ID, WorldNodeType.CITY, CITY_ID, new WorldMoveRequest(WorldNodeType.CAMPAIGN, null));
        assertNull(cityLocation.getFaction());
        verify(locationGateway, org.mockito.Mockito.times(2)).save(cityLocation);
    }

    @Test
    void clanMovesIntoFactionAndKeepsSettlement() {
        final Clan clan = new Clan();
        clan.setLocation(cityLocation);
        when(clanGateway.modify(org.mockito.ArgumentMatchers.eq(5), any())).thenAnswer(call -> {
            final java.util.function.Consumer<Clan> change = call.getArgument(1);
            change.accept(clan);
            return clan;
        });

        interactor.move(CAMPAIGN_ID, WorldNodeType.CLAN, 5, new WorldMoveRequest(WorldNodeType.FACTION, FACTION_ID));

        assertSame(faction, clan.getFaction());
        assertSame(cityLocation, clan.getLocation());
    }

    @Test
    void settlementDoesNotGoIntoAReligion() {
        faction.setKind(FactionKind.RELIGIOUS);

        assertThrows(IllegalArgumentException.class, () -> interactor.move(CAMPAIGN_ID, WorldNodeType.CITY, CITY_ID,
                new WorldMoveRequest(WorldNodeType.FACTION, FACTION_ID)));
        assertNull(cityLocation.getFaction());
    }

    @Test
    void renameRefusesTheNameOfAnotherCityAndRetitlesTheNote() {
        final City other = new City();
        other.setId(5);
        other.setCityName("Bergstadt");
        when(cityGateway.findAll()).thenReturn(List.of(cityLocation.getCity(), other));
        when(cityGateway.save(any())).thenAnswer(call -> call.getArgument(0));

        assertThrows(IllegalArgumentException.class,
                () -> interactor.rename(CAMPAIGN_ID, WorldNodeType.CITY, CITY_ID, "bergstadt"));
        final WorldNodeDTO renamed = interactor.rename(CAMPAIGN_ID, WorldNodeType.CITY, CITY_ID, " Neuhafen ");

        assertEquals("Neuhafen", renamed.name());
        assertEquals("Neuhafen", cityLocation.getCity().getCityName());
        verify(noteUpdater).write(cityLocation.getCity(), null);
    }

    @Test
    void deleteSettlementKeepsShopsWithoutPlaceAndRemovesMarkers() {
        final Shop shop = new Shop();
        shop.setShopId(3);
        shop.setLocation(cityLocation);
        when(shopGateway.findAll()).thenReturn(List.of(shop));
        when(shopGateway.modify(org.mockito.ArgumentMatchers.eq(3), any())).thenAnswer(call -> {
            final java.util.function.Consumer<Shop> change = call.getArgument(1);
            change.accept(shop);
            return shop;
        });
        final MapMarker marker = new MapMarker();
        when(markerGateway.findOn(new MapScope.Place(cityLocation.getId()))).thenReturn(List.of(marker));

        interactor.delete(CAMPAIGN_ID, WorldNodeType.CITY, CITY_ID);

        assertNull(shop.getLocation());
        verify(noteUpdater).remove(marker);
        verify(markerGateway).delete(marker);
        verify(noteUpdater).remove(cityLocation.getCity());
        verify(locationGateway).delete(cityLocation);
        verify(cityGateway).delete(cityLocation.getCity());
    }

    @Test
    void mergeClanMakesItTheCoreAndMovesItsNote() {
        final Clan clan = new Clan();
        clan.setId(12);
        clan.setClan("Das Ewige Feuer");
        clan.setNoteId(55L);
        clan.setNoteText("Die Flamme erlischt nie.");
        when(clanGateway.getById(12)).thenReturn(clan);
        faction.setName("Das Ewige Feuer");
        faction.setKind(FactionKind.RELIGIOUS);

        interactor.mergeClan(CAMPAIGN_ID, FACTION_ID, 12);

        assertSame(clan, faction.getCoreClan());
        assertSame(faction, clan.getFaction());
        verify(noteUpdater).write(faction, "## Aus dem Clan Das Ewige Feuer\n\nDie Flamme erlischt nie.\n");
        verify(noteUpdater).remove(clan);
        assertEquals("Alt\n\n## Aus dem Clan X\n\nNeu\n", WorldEntryInteractor.mergedNote("Alt\n", "X", " Neu "));
    }

    @Test
    void factionOfAnotherCampaignIsRefused() {
        assertThrows(IllegalArgumentException.class, () -> interactor.move(CAMPAIGN_ID, WorldNodeType.CITY, CITY_ID,
                new WorldMoveRequest(WorldNodeType.FACTION, FOREIGN_FACTION_ID)));
        assertNull(cityLocation.getFaction());
    }

    @Test
    void shopInSettlementGetsLocationAndCampaign() {
        final WorldNodeDTO node = interactor.create(CAMPAIGN_ID,
                new WorldEntryRequest(WorldNodeType.SHOP, "  Zum Anker ", WorldNodeType.CITY, CITY_ID));

        final ArgumentCaptor<Shop> saved = ArgumentCaptor.forClass(Shop.class);
        verify(shopGateway).save(saved.capture());
        assertEquals("Zum Anker", saved.getValue().getName());
        assertSame(cityLocation, saved.getValue().getLocation());
        assertEquals(CAMPAIGN_ID, saved.getValue().getCampaign().getId());
        assertEquals(WorldNodeType.SHOP, node.type());
    }

    @Test
    void shopWithoutSettlementHasNoLocation() {
        interactor.create(CAMPAIGN_ID, new WorldEntryRequest(WorldNodeType.SHOP, "Wanderhaendler", null, null));

        final ArgumentCaptor<Shop> saved = ArgumentCaptor.forClass(Shop.class);
        verify(shopGateway).save(saved.capture());
        assertNull(saved.getValue().getLocation());
    }

    @Test
    void invalidRequestsAreRefused() {
        assertThrows(IllegalArgumentException.class, () -> interactor.create(CAMPAIGN_ID,
                new WorldEntryRequest(WorldNodeType.SHOP, " ", null, null)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(CAMPAIGN_ID,
                new WorldEntryRequest(WorldNodeType.CITY, "hafenstadt", null, null)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(CAMPAIGN_ID,
                new WorldEntryRequest(WorldNodeType.NPC, "Bo", null, null)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(CAMPAIGN_ID,
                new WorldEntryRequest(WorldNodeType.CLAN, "Wolf", WorldNodeType.CITY, 99)));
        verify(shopGateway, never()).save(any());
    }

    @Test
    void moveRules() {
        assertTrue(WorldMoveRule.allows(WorldNodeType.NPC, WorldNodeType.SHOP));
        assertTrue(WorldMoveRule.allows(WorldNodeType.NPC, WorldNodeType.CLAN));
        assertTrue(WorldMoveRule.allows(WorldNodeType.QUEST, WorldNodeType.CAMPAIGN));
        assertFalse(WorldMoveRule.allows(WorldNodeType.NPC, WorldNodeType.CITY));
        assertTrue(WorldMoveRule.allows(WorldNodeType.CITY, WorldNodeType.FACTION));
        assertTrue(WorldMoveRule.allows(WorldNodeType.SITE, WorldNodeType.CAMPAIGN));
        assertTrue(WorldMoveRule.allows(WorldNodeType.CLAN, WorldNodeType.FACTION));
        assertTrue(WorldMoveRule.allows(WorldNodeType.SHOP, WorldNodeType.SITE));
        assertFalse(WorldMoveRule.allows(WorldNodeType.SHOP, WorldNodeType.FACTION));
        assertFalse(WorldMoveRule.allows(WorldNodeType.FACTION, WorldNodeType.CAMPAIGN));
        assertThrows(IllegalArgumentException.class, () -> interactor.move(CAMPAIGN_ID, WorldNodeType.SHOP, 3,
                new WorldMoveRequest(WorldNodeType.CLAN, 1)));
    }
}
