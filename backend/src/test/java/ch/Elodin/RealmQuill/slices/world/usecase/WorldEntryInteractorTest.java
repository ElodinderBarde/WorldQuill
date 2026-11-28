package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.City;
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

    private final CampaignGateway campaignGateway = mock(CampaignGateway.class);
    private final LocationGateway locationGateway = mock(LocationGateway.class);
    private final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Shop, Integer> shopGateway = mock(EntityGateway.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Clan, Integer> clanGateway = mock(EntityGateway.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<City, Integer> cityGateway = mock(EntityGateway.class);
    private final WorldEntryInteractor interactor = new WorldEntryInteractor(campaignGateway, locationGateway, catalog,
            new SettlementLocator(locationGateway), new NpcWorkplace(catalog));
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
        assertFalse(WorldMoveRule.allows(WorldNodeType.CITY, WorldNodeType.CAMPAIGN));
        assertThrows(IllegalArgumentException.class, () -> interactor.move(CAMPAIGN_ID, WorldNodeType.SHOP, 3,
                new WorldMoveRequest(WorldNodeType.CLAN, 1)));
    }
}
