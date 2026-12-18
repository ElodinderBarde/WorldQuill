package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.ClanRow;
import ch.Elodin.RealmQuill.slices.world.entity.FactionMemberRole;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.FactionMemberRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.FactionRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.LocationRow;
import ch.Elodin.RealmQuill.slices.world.entity.FactionKind;
import ch.Elodin.RealmQuill.slices.world.entity.SiteType;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.NpcRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.PartyRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.PlayerRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.QuestRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.ShopRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeInteractor.WorldRows;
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
    private static final int SITE_LOCATION = 3;
    private static final int CITY_ID = 10;
    private static final int VILLAGE_ID = 20;
    private static final int SITE_ID = 25;
    private static final int SHOP_ID = 30;
    private static final int CLAN_ID = 40;
    private static final int FACTION_ID = 60;
    private static final int EMPTY_FACTION_ID = 61;
    private static final int RELIGION_ID = 62;
    private static final int RELIGIOUS_CLAN_ID = 41;
    private static final long CITY_NOTE = 100L;

    private final WorldTreeInteractor interactor =
            new WorldTreeInteractor(mock(CampaignGateway.class), mock(WorldTreeGateway.class));

    @Test
    void build_groupsSettlementsByFactionAndKind() {
        final WorldNodeDTO tree = interactor.build(campaign(), rows());

        assertEquals(WorldNodeType.CAMPAIGN, tree.type());
        assertEquals(List.of(WorldTreeInteractor.SETTLEMENTS, WorldTreeInteractor.RELIGIONS, WorldTreeInteractor.CLANS,
                        WorldTreeInteractor.PARTIES, WorldTreeInteractor.ALL_NPCS, WorldTreeInteractor.ALL_QUESTS,
                        WorldTreeInteractor.SHOPS_WITHOUT_SETTLEMENT),
                names(tree.children()));

        final WorldNodeDTO settlements = tree.children().get(0);
        assertEquals(WorldNodeType.FACTION, settlements.childType());
        assertEquals(List.of("Konföderation", "Leere Fraktion", WorldTreeInteractor.WITHOUT_FACTION), names(settlements.children()));

        final WorldNodeDTO faction = settlements.children().get(0);
        assertEquals(WorldNodeType.FACTION, faction.type());
        assertEquals("Konföderation", faction.subtype());
        assertEquals(List.of(WorldTreeInteractor.CITIES, WorldTreeInteractor.SITES), names(faction.children()));
        final WorldNodeDTO city = faction.children().get(0).children().get(0);
        assertEquals(WorldNodeType.CITY, city.type());
        assertEquals(CITY_ID, city.id());
        assertEquals(CITY_NOTE, city.noteId());
        assertEquals(List.of(WorldTreeInteractor.SHOPS, WorldTreeInteractor.QUESTS), names(city.children()));
        final WorldNodeDTO shop = city.children().get(0).children().get(0);
        assertEquals("Schmied", shop.subtype());
        assertEquals(List.of("Arn"), names(shop.children()));
        final WorldNodeDTO site = faction.children().get(1).children().get(0);
        assertEquals(WorldNodeType.SITE, site.type());
        assertEquals("Ruine", site.subtype());

        assertEquals(List.of(), settlements.children().get(1).children());
        final WorldNodeDTO withoutFaction = settlements.children().get(2);
        assertEquals(WorldTreeInteractor.WITHOUT_PLACE, withoutFaction.subtype());
        assertEquals(List.of(WorldTreeInteractor.VILLAGES), names(withoutFaction.children()));
        assertEquals(WorldTreeInteractor.WITHOUT_PLACE, withoutFaction.children().get(0).subtype());
        assertEquals(List.of("Alpha"), names(withoutFaction.children().get(0).children()));
        final WorldNodeDTO village = withoutFaction.children().get(0).children().get(0);
        assertEquals(List.of(WorldTreeInteractor.RESIDENTS, WorldTreeInteractor.QUESTS), names(village.children()));
        assertEquals(List.of("Dora"), names(village.children().get(0).children()));
    }

    @Test
    void build_groupsClanMembersByRole() {
        final WorldNodeDTO clans = interactor.build(campaign(), rows()).children().get(2);
        assertEquals(List.of("Wölfe"), names(clans.children()), "the clan of the religion stands under the religion");
        final WorldNodeDTO clan = clans.children().get(0);

        assertEquals("Wölfe", clan.name());
        assertEquals(List.of("Anführer", WorldTreeInteractor.WITHOUT_ROLE), names(clan.children()));
        assertEquals(List.of("Bea Berg"), names(clan.children().get(0).children()));
        assertEquals(List.of("Cid"), names(clan.children().get(1).children()));
    }

    @Test
    void build_splitsNpcsByAssignmentAndFlag() {
        final WorldNodeDTO allNpcs = interactor.build(campaign(), rows()).children().get(4);

        assertEquals(List.of(WorldTreeInteractor.ASSIGNED, WorldTreeInteractor.UNASSIGNED), names(allNpcs.children()));
        final WorldNodeDTO assigned = allNpcs.children().get(0);
        assertEquals(List.of(WorldTreeInteractor.MARKED, WorldTreeInteractor.UNMARKED), names(assigned.children()));
        assertEquals(List.of("Bea Berg"), names(assigned.children().get(0).children()));
        assertEquals(List.of("Arn", "Cid", "Dora"), names(assigned.children().get(1).children()));
        final WorldNodeDTO unassigned = allNpcs.children().get(1);
        assertEquals(List.of(WorldTreeInteractor.UNMARKED), names(unassigned.children()));
        assertEquals(List.of("NPC 3"), names(unassigned.children().get(0).children()));
    }

    @Test
    void build_splitsQuestsByKind() {
        final WorldNodeDTO allQuests = interactor.build(campaign(), rows()).children().get(5);

        assertEquals(WorldTreeInteractor.WITHOUT_PLACE, allQuests.subtype());
        assertEquals(List.of(WorldTreeInteractor.MAIN_QUESTS, WorldTreeInteractor.QUEST_LINES,
                WorldTreeInteractor.QUESTS_IN_SETTLEMENTS, WorldTreeInteractor.OTHER_QUESTS), names(allQuests.children()));
        assertEquals(List.of("Drache"), names(allQuests.children().get(0).children()));
        final WorldNodeDTO line = allQuests.children().get(1).children().get(0);
        assertEquals("Questreihe: Teil 1", line.name());
        assertEquals(WorldTreeInteractor.QUEST_LINE, line.subtype());
        assertEquals(List.of("Teil 1", "Teil 2"), names(line.children()));
        assertEquals("Teil 1 2/2", line.children().get(1).subtype());
        assertEquals(List.of("Im Dorf"), names(allQuests.children().get(2).children()));
        final WorldNodeDTO others = allQuests.children().get(3);
        assertEquals(WorldTreeInteractor.WITHOUT_PLACE, others.subtype());
        assertEquals(List.of("Ohne Ort"), names(others.children()));
    }

    @Test
    void build_religionHasItsClansAndNoSettlements() {
        final WorldNodeDTO religions = interactor.build(campaign(), rows()).children().get(1);

        assertEquals(WorldTreeInteractor.RELIGION, religions.subtype());
        final WorldNodeDTO religion = religions.children().get(0);
        assertEquals(WorldNodeType.FACTION, religion.type());
        assertEquals("Ewiges Feuer", religion.name());
        assertEquals(WorldTreeInteractor.RELIGION, religion.subtype());
        assertEquals(List.of(WorldTreeInteractor.CLANS), names(religion.children()));
        assertEquals(List.of("Flammenhüter"), names(religion.children().get(0).children()));
    }

    @Test
    void build_partiesWithMembersBackstoryAndInventory() {
        final WorldNodeDTO parties = interactor.build(campaign(), rows()).children().get(3);

        assertEquals(List.of("Die Wanderer", WorldTreeInteractor.WITHOUT_PARTY), names(parties.children()));
        final WorldNodeDTO party = parties.children().get(0);
        assertEquals(WorldNodeType.PARTY, party.type());
        assertEquals(500L, party.noteId());
        assertEquals(List.of("Die Wanderer – Gruppeninventar", WorldTreeInteractor.MEMBERS), names(party.children()));
        final WorldNodeDTO member = party.children().get(1).children().get(0);
        assertEquals(WorldNodeType.PLAYER, member.type());
        assertEquals("Aria", member.name());
        assertEquals(List.of(WorldNodeType.PLAYER_BACKSTORY, WorldNodeType.PLAYER_INVENTORY),
                member.children().stream().map(WorldNodeDTO::type).toList());
        assertEquals(601L, member.children().get(0).noteId());
        assertEquals("Aria – Backstory", member.children().get(0).name(), "same title as PlayerBackstory.noteTitle()");
        assertEquals(List.of("Borin"), names(parties.children().get(1).children()));
    }

    @Test
    void build_factionShowsRepresentativesAndMembers_historicalClansApart() {
        final WorldRows base = rows();
        final WorldRows rows = new WorldRows(base.factions(), base.locations(), base.shops(),
                List.of(new ClanRow(CLAN_ID, "Wölfe", null, VILLAGE_LOCATION, FACTION_ID),
                        new ClanRow(42, "Alte Linie", null, null, null, true),
                        new ClanRow(RELIGIOUS_CLAN_ID, "Flammenhüter", null, null, RELIGION_ID)),
                base.quests(), base.npcs(), base.parties(), base.players(),
                List.of(new FactionMemberRow(FACTION_ID, 2, FactionMemberRole.REPRESENTATIVE, "Botschafter"),
                        new FactionMemberRow(FACTION_ID, 5, FactionMemberRole.MEMBER, null),
                        new FactionMemberRow(RELIGION_ID, 1, FactionMemberRole.MEMBER, null),
                        new FactionMemberRow(FACTION_ID, 99, FactionMemberRole.MEMBER, null)));

        final WorldNodeDTO tree = interactor.build(campaign(), rows);

        final WorldNodeDTO faction = tree.children().get(0).children().get(0);
        assertEquals(List.of(WorldTreeInteractor.REPRESENTATIVES, WorldTreeInteractor.MEMBERS,
                WorldTreeInteractor.CITIES, WorldTreeInteractor.SITES), names(faction.children()));
        assertEquals(WorldTreeInteractor.FACTION_PEOPLE, faction.children().get(0).subtype());
        assertEquals(List.of("Arn (Botschafter)"), names(faction.children().get(0).children()));
        assertEquals(List.of("Dora"), names(faction.children().get(1).children()), "NPC 99 of another world is left out");

        final WorldNodeDTO religion = tree.children().get(1).children().get(0);
        assertEquals(List.of(WorldTreeInteractor.MEMBERS, WorldTreeInteractor.CLANS), names(religion.children()));

        final WorldNodeDTO clans = tree.children().get(2);
        assertEquals(List.of("Wölfe", WorldTreeInteractor.HISTORICAL_CLANS), names(clans.children()));
        assertEquals(List.of("Alte Linie"), names(clans.children().get(1).children()));
    }

    @Test
    void build_battlemapsStandUnderTheirPlace_andAllInTheirOwnGroup() {
        final WorldRows base = rows();
        final List<LocationRow> locations = new java.util.ArrayList<>(base.locations());
        locations.add(battlemap(4, 70, "Taverne", FACTION_ID, CITY_LOCATION));
        locations.add(battlemap(5, 71, "Wegkreuzung", FACTION_ID, null));
        locations.add(battlemap(6, 72, "Lichtung", null, null));
        final WorldRows rows = new WorldRows(base.factions(), locations, base.shops(), base.clans(), base.quests(),
                List.of(new NpcRow(8, "Eda", null, null, null, null, null, false, 4)), base.parties(), base.players());

        final WorldNodeDTO tree = interactor.build(campaign(), rows);
        final WorldNodeDTO settlements = tree.children().get(0);

        final WorldNodeDTO faction = settlements.children().get(0);
        assertEquals(List.of(WorldTreeInteractor.CITIES, WorldTreeInteractor.SITES), names(faction.children()),
                "battlemaps do not stand among the places of a faction");
        final WorldNodeDTO city = faction.children().get(0).children().get(0);
        assertEquals(List.of(WorldTreeInteractor.SHOPS, WorldTreeInteractor.QUESTS, WorldTreeInteractor.BATTLEMAPS),
                names(city.children()));
        final WorldNodeDTO tavern = city.children().get(2).children().get(0);
        assertEquals(WorldNodeType.BATTLEMAP, tavern.type());
        assertEquals(70, tavern.id());
        assertEquals(List.of(WorldTreeInteractor.RESIDENTS), names(tavern.children()));
        assertEquals(List.of("Eda"), names(tavern.children().get(0).children()));

        final WorldNodeDTO withoutFaction = settlements.children().get(2);
        assertEquals(List.of(WorldTreeInteractor.VILLAGES), names(withoutFaction.children()),
                "battlemaps without faction do not mix with the places without faction");

        final WorldNodeDTO battlemaps = tree.children().get(1);
        assertEquals(WorldTreeInteractor.BATTLEMAPS, battlemaps.name());
        assertEquals(WorldNodeType.BATTLEMAP, battlemaps.childType());
        assertEquals(WorldTreeInteractor.WITHOUT_PLACE, battlemaps.subtype());
        assertEquals(List.of("Lichtung", "Taverne", "Wegkreuzung"), names(battlemaps.children()));
        assertEquals("Zeta", battlemaps.children().get(1).subtype(), "the hint names the place of the battlemap");
        assertEquals(null, battlemaps.children().get(0).subtype());
    }

    @Test
    void build_hamletsHaveTheirOwnGroup_specialPlacesStayUnderOther() {
        final WorldRows base = rows();
        final List<LocationRow> locations = new java.util.ArrayList<>(base.locations());
        locations.add(site(7, 26, "Hofstatt", SiteType.HAMLET, null));
        locations.add(site(8, 27, "Silberstollen", SiteType.MINE, null));
        locations.add(site(9, 28, "Klause", SiteType.HERMITAGE, "Höhle"));
        final WorldRows rows = new WorldRows(base.factions(), locations, base.shops(), base.clans(), base.quests(),
                base.npcs(), base.parties(), base.players());

        final WorldNodeDTO faction = interactor.build(campaign(), rows).children().get(0).children().get(0);

        assertEquals(List.of(WorldTreeInteractor.CITIES, WorldTreeInteractor.HAMLETS, WorldTreeInteractor.SITES),
                names(faction.children()));
        final WorldNodeDTO hamlets = faction.children().get(1);
        assertEquals(WorldNodeType.SITE, hamlets.childType());
        assertEquals(SiteType.HAMLET.name(), hamlets.siteType(), "new entries of the group are hamlets");
        final WorldNodeDTO hamlet = hamlets.children().get(0);
        assertEquals(WorldNodeType.SITE, hamlet.type());
        assertEquals(26, hamlet.id());
        assertEquals("Weiler", hamlet.subtype());
        assertEquals(SiteType.HAMLET.name(), hamlet.siteType());

        final WorldNodeDTO others = faction.children().get(2);
        assertEquals(null, others.siteType());
        assertEquals(List.of("Alte Feste", "Klause", "Silberstollen"), names(others.children()));
        assertEquals(List.of("Ruine", "Höhle", "Mine"), others.children().stream().map(WorldNodeDTO::subtype).toList(),
                "the kind in words wins over the name of the type");
    }

    @Test
    void build_subPlacesStandOnlyUnderTheirParent_twoLevels() {
        final WorldRows base = rows();
        final List<LocationRow> locations = new java.util.ArrayList<>(base.locations());
        locations.add(subPlace(7, 26, "Silberstollen", SiteType.MINE, CITY_LOCATION));
        locations.add(subPlace(8, 27, "Kreuzweg", SiteType.CROSSROADS, 7));
        locations.add(battlemap(9, 73, "Schacht", FACTION_ID, 8));
        locations.add(subPlace(10, 28, "Waisenhof", SiteType.HAMLET, 99));
        final WorldRows rows = new WorldRows(base.factions(), locations, base.shops(), base.clans(), base.quests(),
                base.npcs(), base.parties(), base.players());

        final WorldNodeDTO faction = interactor.build(campaign(), rows).children().get(0).children().get(0);

        assertEquals(List.of(WorldTreeInteractor.CITIES, WorldTreeInteractor.HAMLETS, WorldTreeInteractor.SITES),
                names(faction.children()), "the sub-place with a missing parent stays in its faction");
        assertEquals(List.of("Waisenhof"), names(faction.children().get(1).children()));
        assertEquals(List.of("Alte Feste"), names(faction.children().get(2).children()),
                "the mine stands only under its city");
        final WorldNodeDTO city = faction.children().get(0).children().get(0);
        assertEquals(List.of(WorldTreeInteractor.SHOPS, WorldTreeInteractor.QUESTS, WorldTreeInteractor.SUB_PLACES),
                names(city.children()));
        final WorldNodeDTO subPlaces = city.children().get(2);
        assertEquals(WorldNodeType.SITE, subPlaces.childType());
        assertEquals(WorldTreeInteractor.SUB_PLACE, subPlaces.subtype());
        final WorldNodeDTO mine = subPlaces.children().get(0);
        assertEquals(26, mine.id());
        final WorldNodeDTO crossroads = mine.children().get(0).children().get(0);
        assertEquals(WorldTreeInteractor.SUB_PLACES, mine.children().get(0).name());
        assertEquals(27, crossroads.id());
        assertEquals(List.of(WorldTreeInteractor.BATTLEMAPS), names(crossroads.children()),
                "a battlemap hangs on the second level as well");
    }

    @Test
    void build_withoutEntries_hasNoGroups() {
        final WorldNodeDTO tree = interactor.build(campaign(),
                new WorldRows(List.of(), List.of(), List.of(), List.of(), List.of(), List.of(), List.of(), List.of()));

        assertEquals(List.of(), tree.children());
    }

    private static WorldRows rows() {
        return new WorldRows(
                List.of(new FactionRow(FACTION_ID, "Konföderation", null, "Konföderation", FactionKind.POLITICAL),
                        new FactionRow(EMPTY_FACTION_ID, "Leere Fraktion", null, (String) null, FactionKind.POLITICAL),
                        new FactionRow(RELIGION_ID, "Ewiges Feuer", null, (String) null, FactionKind.RELIGIOUS)),
                List.of(new LocationRow(CITY_LOCATION, CITY_ID, "Zeta", CITY_NOTE, null, null, null,
                                null, null, null, null, FACTION_ID),
                        new LocationRow(VILLAGE_LOCATION, null, null, null, VILLAGE_ID, "Alpha", null,
                                null, null, null, null, null),
                        new LocationRow(SITE_LOCATION, null, null, null, null, null, null,
                                SITE_ID, "Alte Feste", null, "Ruine", FACTION_ID)),
                List.of(new ShopRow(SHOP_ID, "Schmiede", null, CITY_LOCATION, "Schmied"), new ShopRow(31, "Lager", null, null, null)),
                List.of(new ClanRow(CLAN_ID, "Wölfe", null, VILLAGE_LOCATION, FACTION_ID),
                        new ClanRow(RELIGIOUS_CLAN_ID, "Flammenhüter", null, null, RELIGION_ID)),
                List.of(new QuestRow(50, "Ohne Ort", null, null, null, false),
                        new QuestRow(51, "Teil 2", null, CITY_LOCATION, 52, false),
                        new QuestRow(52, "Teil 1", null, null, null, false),
                        new QuestRow(53, "Drache", null, CITY_LOCATION, null, true),
                        new QuestRow(54, "Im Dorf", null, VILLAGE_LOCATION, null, false)),
                List.of(new NpcRow(1, "Bea", "Berg", null, CLAN_ID, null, " Anführer ", true, null),
                        new NpcRow(2, "Arn", null, null, null, SHOP_ID, null, false, null),
                        new NpcRow(3, null, null, null, null, null, null, false, null),
                        new NpcRow(4, "Cid", null, null, CLAN_ID, null, "", false, null),
                        new NpcRow(5, "Dora", null, null, null, null, null, false, VILLAGE_LOCATION)),
                List.of(new PartyRow(9L, "Die Wanderer", 500L)),
                List.of(new PlayerRow(1L, "Aria", 9L, 600L, 601L), new PlayerRow(2L, "Borin", null, null, null)));
    }

    private static LocationRow battlemap(int locationId, int battlemapId, String name, Integer factionId, Integer parentId) {
        return new LocationRow(locationId, null, null, null, null, null, null, null, null, null, null, factionId,
                battlemapId, name, null, parentId);
    }

    private static LocationRow site(int locationId, int siteId, String name, SiteType type, String kind) {
        return new LocationRow(locationId, null, null, null, null, null, null, siteId, name, null, kind, FACTION_ID,
                null, null, null, null, type);
    }

    private static LocationRow subPlace(int locationId, int siteId, String name, SiteType type, int parentId) {
        return new LocationRow(locationId, null, null, null, null, null, null, siteId, name, null, null, FACTION_ID,
                null, null, null, parentId, type);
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
