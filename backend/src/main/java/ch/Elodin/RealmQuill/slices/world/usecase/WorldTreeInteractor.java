package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.FactionMemberRole;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.ClanRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.FactionMemberRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.FactionRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.LocationRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.NpcRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.PartyRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.PlayerRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.QuestRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.ShopRow;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Builds the World tree of a campaign:
 * settlements by political faction (cities, villages, other places, battlemaps without parent, each with shops,
 * residents and quests; the battlemaps of a place stand under the place),
 * religions with their clans, the other clans with their roles and members, the parties with their members
 * (notes, backstory, inventory), all NPCs by assignment and flag, all quests by kind.
 */
@Service
public class WorldTreeInteractor {

    static final String SETTLEMENTS = "Ortschaften";
    static final String WITHOUT_FACTION = "Ohne Fraktion";
    static final String CITIES = "Städte";
    static final String VILLAGES = "Dörfer";
    static final String SITES = "Anderes";
    static final String BATTLEMAPS = "Battlemaps";
    static final String SHOPS = "Shops";
    static final String QUESTS = "Quests";
    static final String CLANS = "Clans";
    static final String RELIGIONS = "Religionen";
    static final String PARTIES = "Partys";
    static final String MEMBERS = "Mitglieder";
    static final String REPRESENTATIVES = "Repräsentanten";
    static final String HISTORICAL_CLANS = "Historische Clans";
    /** subtype of the groups "Repräsentanten" and "Mitglieder" of a faction (not roles of the core clan). */
    static final String FACTION_PEOPLE = "FACTION_PEOPLE";
    static final String WITHOUT_PARTY = "Ohne Party";
    static final String BACKSTORY = "Backstory";
    static final String INVENTORY = "Inventar";
    static final String PARTY_INVENTORY = "Gruppeninventar";
    /** subtype of a religious faction (political factions show their government type). */
    static final String RELIGION = "RELIGION";
    static final String WITHOUT_ROLE = "Ohne Rolle";
    static final String SHOPS_WITHOUT_SETTLEMENT = "Shops ohne Ort";
    static final String ALL_QUESTS = "Alle Quests";
    static final String MAIN_QUESTS = "Hauptquest";
    static final String QUEST_LINES = "Questreihen";
    static final String QUESTS_IN_SETTLEMENTS = "In Ortschaften";
    static final String OTHER_QUESTS = "Andere";
    static final String ALL_NPCS = "Alle NPCs";
    static final String RESIDENTS = "Bewohner";
    static final String ASSIGNED = "Zugeordnet";
    static final String UNASSIGNED = "Nicht zugeordnet";
    static final String MARKED = "Mit Markierung";
    static final String UNMARKED = "Ohne Markierung";
    static final String QUEST_LINE_PREFIX = "Questreihe: ";
    /** subtype of a quest line group: the tree offers "change order" and "index note" for it. */
    static final String QUEST_LINE = "QUEST_LINE";
    /**
     * subtype of a group that means "without place" (without settlement or without faction): an entry dropped
     * on it loses its place. Other groups of the campaign are no drop target.
     */
    static final String WITHOUT_PLACE = "WITHOUT_PLACE";

    private static final Comparator<WorldNodeDTO> BY_NAME = Comparator.comparing(
            WorldNodeDTO::name, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));

    /** All rows of one campaign that the tree needs. */
    record WorldRows(List<FactionRow> factions, List<LocationRow> locations, List<ShopRow> shops,
                     List<ClanRow> clans, List<QuestRow> quests, List<NpcRow> npcs,
                     List<PartyRow> parties, List<PlayerRow> players, List<FactionMemberRow> factionMembers) {

        WorldRows(List<FactionRow> factions, List<LocationRow> locations, List<ShopRow> shops,
                  List<ClanRow> clans, List<QuestRow> quests, List<NpcRow> npcs,
                  List<PartyRow> parties, List<PlayerRow> players) {
            this(factions, locations, shops, clans, quests, npcs, parties, players, List.of());
        }

        /** Ids of the religious factions: their clans stand under the religion, not under "Clans". */
        Set<Integer> religionIds() {
            return factions.stream().filter(FactionRow::religious).map(FactionRow::id).collect(Collectors.toSet());
        }

        /** Merged clans: they appear as part of their faction, not as clans of their own. */
        Set<Integer> coreClanIds() {
            return factions.stream().map(FactionRow::coreClanId).filter(Objects::nonNull).collect(Collectors.toSet());
        }

        /** Roles and members of the core clan of the faction (empty without core clan). */
        List<WorldNodeDTO> coreClanRoles(FactionRow faction) {
            if (faction.coreClanId() == null) {
                return List.of();
            }
            return roleGroups(npcs.stream().filter(npc -> Objects.equals(npc.clanId(), faction.coreClanId())).toList());
        }

        /** Roles of the core clan, then "Repräsentanten" and "Mitglieder" of the faction itself. */
        List<WorldNodeDTO> factionPeople(FactionRow faction) {
            final List<WorldNodeDTO> groups = new ArrayList<>(coreClanRoles(faction));
            addGroup(groups, WorldNodeDTO.group(REPRESENTATIVES, WorldNodeType.NPC, FACTION_PEOPLE,
                    memberNodes(faction, FactionMemberRole.REPRESENTATIVE)));
            addGroup(groups, WorldNodeDTO.group(MEMBERS, WorldNodeType.NPC, FACTION_PEOPLE,
                    memberNodes(faction, FactionMemberRole.MEMBER)));
            return groups;
        }

        private List<WorldNodeDTO> memberNodes(FactionRow faction, FactionMemberRole role) {
            final Map<Integer, NpcRow> npcById = npcs.stream().collect(Collectors.toMap(NpcRow::id, Function.identity()));
            return factionMembers.stream()
                    .filter(member -> member.factionId() == faction.id() && member.role() == role)
                    .filter(member -> npcById.containsKey(member.npcId()))
                    .map(member -> {
                        final NpcRow npc = npcById.get(member.npcId());
                        final String name = member.title() == null ? npcName(npc) : npcName(npc) + " (" + member.title() + ")";
                        return WorldNodeDTO.leaf(WorldNodeType.NPC, npc.id(), name, npc.noteId());
                    })
                    .sorted(BY_NAME)
                    .toList();
        }
    }

    private final CampaignGateway campaignGateway;
    private final WorldTreeGateway treeGateway;

    public WorldTreeInteractor(CampaignGateway campaignGateway, WorldTreeGateway treeGateway) {
        this.campaignGateway = campaignGateway;
        this.treeGateway = treeGateway;
    }

    @Transactional(readOnly = true)
    public WorldNodeDTO getTree(int campaignId) {
        final Campaign campaign = campaignGateway.getById(campaignId);
        return build(campaign, new WorldRows(treeGateway.findFactions(campaignId), treeGateway.findLocations(campaignId),
                treeGateway.findShops(campaignId), treeGateway.findClans(campaignId), treeGateway.findQuests(campaignId),
                treeGateway.findNpcs(campaignId), treeGateway.findParties(), treeGateway.findPlayers(),
                treeGateway.findFactionMembers(campaignId)));
    }

    WorldNodeDTO build(Campaign campaign, WorldRows rows) {
        final List<List<QuestRow>> questLines = QuestLines.of(rows.quests());
        final Map<Integer, String> linePositions = QuestLines.positions(questLines);

        final List<WorldNodeDTO> children = new ArrayList<>();
        addGroup(children, WorldNodeDTO.group(SETTLEMENTS, WorldNodeType.FACTION, settlementsByFaction(rows, linePositions)));
        final Set<Integer> religionIds = rows.religionIds();
        final Set<Integer> coreClanIds = rows.coreClanIds();
        addGroup(children, WorldNodeDTO.group(RELIGIONS, WorldNodeType.FACTION, RELIGION, religions(rows)));
        addGroup(children, WorldNodeDTO.group(CLANS, WorldNodeType.CLAN, clanNodes(rows.clans().stream()
                .filter(clan -> !coreClanIds.contains(clan.id()))
                .filter(clan -> clan.factionId() == null || !religionIds.contains(clan.factionId())).toList(), rows.npcs())));
        addGroup(children, WorldNodeDTO.group(PARTIES, WorldNodeType.PARTY, parties(rows.parties(), rows.players())));
        addGroup(children, WorldNodeDTO.group(ALL_NPCS, WorldNodeType.NPC, allNpcs(rows.npcs())));
        addGroup(children, WorldNodeDTO.group(ALL_QUESTS, WorldNodeType.QUEST, WITHOUT_PLACE,
                allQuests(rows.quests(), questLines, linePositions)));
        addGroup(children, WorldNodeDTO.group(SHOPS_WITHOUT_SETTLEMENT, WorldNodeType.SHOP, WITHOUT_PLACE,
                shopNodes(rows.shops(), shop -> shop.locationId() == null, npcNodesBy(rows.npcs(), NpcRow::shopId))));
        return WorldNodeDTO.entity(WorldNodeType.CAMPAIGN, campaign.getId(), campaign.getCampaignName(),
                campaign.getNoteId(), children);
    }

    // Settlements

    /**
     * Every political faction (also without settlement, so that settlements can be dropped on it), then "Ohne Fraktion"
     * with the settlements without political faction.
     */
    private List<WorldNodeDTO> settlementsByFaction(WorldRows rows, Map<Integer, String> linePositions) {
        final Map<Integer, List<WorldNodeDTO>> npcsByShop = npcNodesBy(rows.npcs(), NpcRow::shopId);
        final Map<Integer, List<WorldNodeDTO>> residents = npcNodesBy(rows.npcs(), NpcRow::locationId);
        final Set<Integer> locationIds = rows.locations().stream().map(LocationRow::locationId).collect(Collectors.toSet());
        final Map<Integer, List<LocationRow>> battlemapsByParent = rows.locations().stream()
                .filter(location -> location.battlemapId() != null && location.parentLocationId() != null)
                .collect(Collectors.groupingBy(LocationRow::parentLocationId));
        final Function<LocationRow, WorldNodeDTO> battlemap = location ->
                settlement(location, rows.shops(), rows.quests(), npcsByShop, residents, linePositions, List.of());
        final Function<LocationRow, WorldNodeDTO> settlement = location ->
                settlement(location, rows.shops(), rows.quests(), npcsByShop, residents, linePositions,
                        settlements(battlemapsByParent.getOrDefault(location.locationId(), List.of()), any -> true, battlemap));
        // A battlemap whose parent is not in the tree stands alone, so that it does not get lost.
        final Predicate<LocationRow> alone = location -> location.battlemapId() != null
                && (location.parentLocationId() == null || !locationIds.contains(location.parentLocationId()));

        final Set<Integer> religionIds = rows.religionIds();
        final List<WorldNodeDTO> nodes = new ArrayList<>(rows.factions().stream()
                .filter(faction -> !faction.religious())
                .map(faction -> {
                    final List<WorldNodeDTO> children = new ArrayList<>(rows.factionPeople(faction));
                    children.addAll(placeGroups(rows.locations(), location -> Objects.equals(location.factionId(), faction.id()),
                            settlement, alone, null));
                    return new WorldNodeDTO(WorldNodeType.FACTION, faction.id(), faction.name(), faction.noteId(),
                            null, faction.governmentType(), children);
                })
                .sorted(BY_NAME)
                .toList());
        final List<WorldNodeDTO> withoutFaction = placeGroups(rows.locations(),
                location -> location.factionId() == null || religionIds.contains(location.factionId()), settlement, alone,
                WITHOUT_PLACE);
        addGroup(nodes, WorldNodeDTO.group(WITHOUT_FACTION, WorldNodeType.CITY, WITHOUT_PLACE, withoutFaction));
        return nodes;
    }

    /** "Städte", "Dörfer", "Anderes" and the battlemaps without parent of the locations that pass the filter. */
    private static List<WorldNodeDTO> placeGroups(List<LocationRow> locations, Predicate<LocationRow> filter,
                                                  Function<LocationRow, WorldNodeDTO> settlement,
                                                  Predicate<LocationRow> aloneBattlemap, String subtype) {
        final List<WorldNodeDTO> groups = new ArrayList<>();
        addGroup(groups, WorldNodeDTO.group(CITIES, WorldNodeType.CITY, subtype,
                settlements(locations, filter.and(location -> location.cityId() != null), settlement)));
        addGroup(groups, WorldNodeDTO.group(VILLAGES, WorldNodeType.VILLAGE, subtype,
                settlements(locations, filter.and(location -> location.villageId() != null), settlement)));
        addGroup(groups, WorldNodeDTO.group(SITES, WorldNodeType.SITE, subtype,
                settlements(locations, filter.and(location -> location.siteId() != null), settlement)));
        addGroup(groups, WorldNodeDTO.group(BATTLEMAPS, WorldNodeType.BATTLEMAP, subtype,
                settlements(locations, filter.and(aloneBattlemap), settlement)));
        return groups;
    }

    private static List<WorldNodeDTO> settlements(List<LocationRow> locations, Predicate<LocationRow> filter,
                                                  Function<LocationRow, WorldNodeDTO> settlement) {
        return locations.stream().filter(filter).map(settlement).sorted(BY_NAME).toList();
    }

    private WorldNodeDTO settlement(LocationRow location, List<ShopRow> shops, List<QuestRow> quests,
                                    Map<Integer, List<WorldNodeDTO>> npcsByShop,
                                    Map<Integer, List<WorldNodeDTO>> residents, Map<Integer, String> linePositions,
                                    List<WorldNodeDTO> battlemaps) {
        final Predicate<Integer> here = id -> id != null && id == location.locationId();
        final List<WorldNodeDTO> children = new ArrayList<>();
        addGroup(children, WorldNodeDTO.group(SHOPS, WorldNodeType.SHOP,
                shopNodes(shops, shop -> here.test(shop.locationId()), npcsByShop)));
        addGroup(children, WorldNodeDTO.group(RESIDENTS, WorldNodeType.NPC,
                residents.getOrDefault(location.locationId(), List.of())));
        addGroup(children, WorldNodeDTO.group(QUESTS, WorldNodeType.QUEST,
                questNodes(quests, quest -> here.test(quest.locationId()), linePositions)));
        addGroup(children, WorldNodeDTO.group(BATTLEMAPS, WorldNodeType.BATTLEMAP, battlemaps));

        if (location.cityId() != null) {
            return WorldNodeDTO.entity(WorldNodeType.CITY, location.cityId(), location.cityName(), location.cityNoteId(), children);
        }
        if (location.villageId() != null) {
            return WorldNodeDTO.entity(WorldNodeType.VILLAGE, location.villageId(), location.villageName(),
                    location.villageNoteId(), children);
        }
        if (location.siteId() != null) {
            return new WorldNodeDTO(WorldNodeType.SITE, location.siteId(), location.siteName(), location.siteNoteId(), null,
                    location.siteKind(), children);
        }
        return WorldNodeDTO.entity(WorldNodeType.BATTLEMAP, location.battlemapId(), location.battlemapName(),
                location.battlemapNoteId(), children);
    }

    private List<WorldNodeDTO> shopNodes(List<ShopRow> shops, Predicate<ShopRow> filter,
                                         Map<Integer, List<WorldNodeDTO>> npcsByShop) {
        return shops.stream().filter(filter)
                .map(shop -> new WorldNodeDTO(WorldNodeType.SHOP, shop.id(), shop.name(), shop.noteId(), null,
                        shop.shopType(), npcsByShop.getOrDefault(shop.id(), List.of())))
                .sorted(BY_NAME)
                .toList();
    }

    // Religions

    /** Each religious faction with the roles of its core clan and the other clans that belong to it. */
    private static List<WorldNodeDTO> religions(WorldRows rows) {
        final Set<Integer> coreClanIds = rows.coreClanIds();
        return rows.factions().stream()
                .filter(FactionRow::religious)
                .map(religion -> {
                    final List<WorldNodeDTO> children = new ArrayList<>(rows.factionPeople(religion));
                    addGroup(children, WorldNodeDTO.group(CLANS, WorldNodeType.CLAN, clanNodes(rows.clans().stream()
                            .filter(clan -> !coreClanIds.contains(clan.id()))
                            .filter(clan -> Objects.equals(clan.factionId(), religion.id())).toList(), rows.npcs())));
                    return new WorldNodeDTO(WorldNodeType.FACTION, religion.id(), religion.name(), religion.noteId(), null,
                            RELIGION, children);
                })
                .sorted(BY_NAME)
                .toList();
    }

    // Parties

    /** Each party (note = info) with its inventory and members, then the player characters without party. */
    private static List<WorldNodeDTO> parties(List<PartyRow> parties, List<PlayerRow> players) {
        final List<WorldNodeDTO> nodes = new ArrayList<>(parties.stream()
                .map(party -> {
                    final int partyId = Math.toIntExact(party.id());
                    final List<WorldNodeDTO> children = new ArrayList<>();
                    children.add(WorldNodeDTO.leaf(WorldNodeType.PARTY_INVENTORY, partyId, fullName(party.name(), PARTY_INVENTORY), null));
                    addGroup(children, WorldNodeDTO.group(MEMBERS, WorldNodeType.PLAYER,
                            playerNodes(players, player -> Objects.equals(player.partyId(), party.id()))));
                    return WorldNodeDTO.entity(WorldNodeType.PARTY, partyId, party.name(), party.noteId(), children);
                })
                .sorted(BY_NAME)
                .toList());
        addGroup(nodes, WorldNodeDTO.group(WITHOUT_PARTY, WorldNodeType.PLAYER, playerNodes(players, player -> player.partyId() == null)));
        return nodes;
    }

    /** Player character (note = notes of the DM) with backstory and inventory. */
    private static List<WorldNodeDTO> playerNodes(List<PlayerRow> players, Predicate<PlayerRow> filter) {
        return players.stream().filter(filter)
                .map(player -> {
                    final int playerId = Math.toIntExact(player.id());
                    return WorldNodeDTO.entity(WorldNodeType.PLAYER, playerId, player.name(), player.noteId(), List.of(
                            WorldNodeDTO.leaf(WorldNodeType.PLAYER_BACKSTORY, playerId, fullName(player.name(), BACKSTORY),
                                    player.backstoryNoteId()),
                            WorldNodeDTO.leaf(WorldNodeType.PLAYER_INVENTORY, playerId, fullName(player.name(), INVENTORY), null)));
                })
                .sorted(BY_NAME)
                .toList();
    }

    /**
     * Full name of a part of a party or character, for example "Aria – Backstory": the name is also the title of the
     * note (wiki links need unique titles). The tree shows only the part.
     */
    static String fullName(String owner, String part) {
        return owner + " – " + part;
    }

    // Clans

    /** Each clan with its roles; members without a role stand under "Ohne Rolle" at the end. */
    private static List<WorldNodeDTO> clanNodes(List<ClanRow> clans, List<NpcRow> npcs) {
        final Map<Integer, List<NpcRow>> membersByClan = npcs.stream()
                .filter(npc -> npc.clanId() != null)
                .collect(Collectors.groupingBy(NpcRow::clanId));
        final Function<ClanRow, WorldNodeDTO> clanNode = clan -> WorldNodeDTO.entity(WorldNodeType.CLAN, clan.id(),
                clan.name(), clan.noteId(), roleGroups(membersByClan.getOrDefault(clan.id(), List.of())));
        final List<WorldNodeDTO> nodes = new ArrayList<>(clans.stream()
                .filter(clan -> !clan.historical()).map(clanNode).sorted(BY_NAME).toList());
        addGroup(nodes, WorldNodeDTO.group(HISTORICAL_CLANS, WorldNodeType.CLAN,
                clans.stream().filter(ClanRow::historical).map(clanNode).sorted(BY_NAME).toList()));
        return nodes;
    }

    private static List<WorldNodeDTO> roleGroups(List<NpcRow> members) {
        final Map<String, List<NpcRow>> byRole = members.stream()
                .collect(Collectors.groupingBy(WorldTreeInteractor::roleOf));
        final List<WorldNodeDTO> groups = new ArrayList<>(byRole.entrySet().stream()
                .filter(entry -> !entry.getKey().equals(WITHOUT_ROLE))
                .map(entry -> WorldNodeDTO.group(entry.getKey(), WorldNodeType.NPC, sortedNpcNodes(entry.getValue())))
                .sorted(BY_NAME)
                .toList());
        addGroup(groups, WorldNodeDTO.group(WITHOUT_ROLE, WorldNodeType.NPC,
                sortedNpcNodes(byRole.getOrDefault(WITHOUT_ROLE, List.of()))));
        return groups;
    }

    private static String roleOf(NpcRow npc) {
        return npc.clanPosition() == null || npc.clanPosition().isBlank() ? WITHOUT_ROLE : npc.clanPosition().trim();
    }

    // NPCs

    /** Assigned = member of a clan or working in a shop; each part split by the flag symbol. */
    private static List<WorldNodeDTO> allNpcs(List<NpcRow> npcs) {
        final Predicate<NpcRow> assigned = npc -> npc.clanId() != null || npc.shopId() != null
                || npc.locationId() != null;
        final List<WorldNodeDTO> groups = new ArrayList<>();
        addGroup(groups, WorldNodeDTO.group(ASSIGNED, WorldNodeType.NPC, byFlag(npcs, assigned)));
        addGroup(groups, WorldNodeDTO.group(UNASSIGNED, WorldNodeType.NPC, byFlag(npcs, assigned.negate())));
        return groups;
    }

    private static List<WorldNodeDTO> byFlag(List<NpcRow> npcs, Predicate<NpcRow> filter) {
        final List<WorldNodeDTO> groups = new ArrayList<>();
        addGroup(groups, WorldNodeDTO.group(MARKED, WorldNodeType.NPC,
                sortedNpcNodes(npcs.stream().filter(filter.and(NpcRow::marked)).toList())));
        addGroup(groups, WorldNodeDTO.group(UNMARKED, WorldNodeType.NPC,
                sortedNpcNodes(npcs.stream().filter(filter.and(npc -> !npc.marked())).toList())));
        return groups;
    }

    // Quests

    /**
     * Main quests (also when they are part of a line), all quest lines, then the single quests in a settlement
     * and the other single quests. "Andere" means "without settlement" when a quest is dropped on it.
     */
    private List<WorldNodeDTO> allQuests(List<QuestRow> quests, List<List<QuestRow>> lines,
                                         Map<Integer, String> linePositions) {
        final Predicate<QuestRow> single = quest -> !linePositions.containsKey(quest.id()) && !quest.mainQuest();
        final List<WorldNodeDTO> groups = new ArrayList<>();
        addGroup(groups, WorldNodeDTO.group(MAIN_QUESTS, null, questNodes(quests, QuestRow::mainQuest, linePositions)));
        addGroup(groups, WorldNodeDTO.group(QUEST_LINES, null, lines.stream()
                .map(line -> WorldNodeDTO.group(QUEST_LINE_PREFIX + line.getFirst().name(), WorldNodeType.QUEST, QUEST_LINE,
                        line.stream().map(quest -> questNode(quest, linePositions)).toList()))
                .toList()));
        addGroup(groups, WorldNodeDTO.group(QUESTS_IN_SETTLEMENTS, null,
                questNodes(quests, single.and(quest -> quest.locationId() != null), linePositions)));
        addGroup(groups, WorldNodeDTO.group(OTHER_QUESTS, WorldNodeType.QUEST, WITHOUT_PLACE,
                questNodes(quests, single.and(quest -> quest.locationId() == null), linePositions)));
        return groups;
    }

    private List<WorldNodeDTO> questNodes(List<QuestRow> quests, Predicate<QuestRow> filter,
                                          Map<Integer, String> linePositions) {
        return quests.stream().filter(filter)
                .map(quest -> questNode(quest, linePositions))
                .sorted(BY_NAME)
                .toList();
    }

    private static WorldNodeDTO questNode(QuestRow quest, Map<Integer, String> linePositions) {
        return new WorldNodeDTO(WorldNodeType.QUEST, quest.id(), quest.name(), quest.noteId(), null,
                linePositions.get(quest.id()), List.of());
    }

    // Helpers

    private static Map<Integer, List<WorldNodeDTO>> npcNodesBy(List<NpcRow> npcs, Function<NpcRow, Integer> key) {
        return npcs.stream()
                .filter(npc -> key.apply(npc) != null)
                .collect(Collectors.groupingBy(key, Collectors.collectingAndThen(Collectors.toList(),
                        WorldTreeInteractor::sortedNpcNodes)));
    }

    private static List<WorldNodeDTO> sortedNpcNodes(List<NpcRow> npcs) {
        return npcs.stream().map(WorldTreeInteractor::npcNode).sorted(BY_NAME).toList();
    }

    private static WorldNodeDTO npcNode(NpcRow npc) {
        return WorldNodeDTO.leaf(WorldNodeType.NPC, npc.id(), npcName(npc), npc.noteId());
    }

    /** Same rule as Npc.displayName(): the name parts that exist, or "NPC <id>". */
    static String npcName(NpcRow npc) {
        final String name = Stream.of(npc.firstName(), npc.lastName())
                .filter(Objects::nonNull)
                .collect(Collectors.joining(" "));
        return name.isEmpty() ? "NPC " + npc.id() : name;
    }

    /** Empty groups are left out. */
    private static void addGroup(List<WorldNodeDTO> target, WorldNodeDTO group) {
        if (!group.children().isEmpty()) {
            target.add(group);
        }
    }
}
