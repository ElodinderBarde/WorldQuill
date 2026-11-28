package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.ClanRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.LocationRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.NpcRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.QuestRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.ShopRow;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;

class WorldTreeInteractorTest {

    private static final int CAMPAIGN_ID = 7;
    private static final int CITY_LOCATION = 1;
    private static final int VILLAGE_LOCATION = 2;
    private static final int CITY_ID = 10;
    private static final int VILLAGE_ID = 20;
    private static final int SHOP_ID = 30;
    private static final int CLAN_ID = 40;
    private static final long CITY_NOTE = 100L;

    private final WorldTreeInteractor interactor =
            new WorldTreeInteractor(mock(CampaignGateway.class), mock(WorldTreeGateway.class));

    @Test
    void build_groupsEntitiesBySettlementAndListsAllNpcs() {
        final WorldNodeDTO tree = interactor.build(campaign(),
                List.of(new LocationRow(CITY_LOCATION, CITY_ID, "Zeta", CITY_NOTE, null, null, null),
                        new LocationRow(VILLAGE_LOCATION, null, null, null, VILLAGE_ID, "Alpha", null)),
                List.of(new ShopRow(SHOP_ID, "Schmiede", null, CITY_LOCATION, "Schmied"), new ShopRow(31, "Lager", null, null, null)),
                List.of(new ClanRow(CLAN_ID, "Wölfe", null, VILLAGE_LOCATION)),
                List.of(new QuestRow(50, "Ohne Ort", null, null, null), new QuestRow(51, "Teil 2", null, CITY_LOCATION, 52),
                        new QuestRow(52, "Teil 1", null, null, null)),
                List.of(new NpcRow(1, "Bea", "Berg", null, CLAN_ID, null),
                        new NpcRow(2, "Arn", null, null, null, SHOP_ID),
                        new NpcRow(3, null, null, null, null, null)));

        assertEquals(WorldNodeType.CAMPAIGN, tree.type());
        assertEquals(List.of(WorldTreeInteractor.SETTLEMENTS, WorldTreeInteractor.ALL_QUESTS,
                        WorldTreeInteractor.SHOPS_WITHOUT_SETTLEMENT, WorldTreeInteractor.ALL_NPCS),
                names(tree.children()));

        final List<WorldNodeDTO> settlements = tree.children().get(0).children();
        assertEquals(List.of("Alpha", "Zeta"), names(settlements));
        final WorldNodeDTO city = settlements.get(1);
        assertEquals(WorldNodeType.CITY, city.type());
        assertEquals(CITY_ID, city.id());
        assertEquals(CITY_NOTE, city.noteId());
        final WorldNodeDTO shop = city.children().get(0).children().get(0);
        assertEquals("Schmiede", shop.name());
        assertEquals("Schmied", shop.subtype());
        assertEquals(WorldNodeType.SHOP, city.children().get(0).childType());
        assertEquals(List.of("Arn"), names(shop.children()));

        final WorldNodeDTO clan = settlements.get(0).children().get(0).children().get(0);
        assertEquals(List.of("Bea Berg"), names(clan.children()));

        final List<WorldNodeDTO> allQuests = tree.children().get(1).children();
        assertEquals(List.of("Questreihe: Teil 1", "Ohne Ort"), names(allQuests));
        assertEquals(List.of("Teil 1", "Teil 2"), names(allQuests.get(0).children()));
        assertEquals("Teil 1 2/2", allQuests.get(0).children().get(1).subtype());
        assertEquals(List.of("Arn", "Bea Berg", "NPC 3"), names(tree.children().get(3).children()));
    }

    @Test
    void build_withoutEntries_hasNoGroups() {
        final WorldNodeDTO tree = interactor.build(campaign(), List.of(), List.of(), List.of(), List.of(), List.of());

        assertEquals(List.of(), tree.children());
    }

    private static Campaign campaign() {
        final Campaign campaign = new Campaign();
        campaign.setId(CAMPAIGN_ID);
        campaign.setCampaignName("Testwelt");
        return campaign;
    }

    private static List<String> names(List<WorldNodeDTO> nodes) {
        return nodes.stream().map(WorldNodeDTO::name).toList();
    }
}
