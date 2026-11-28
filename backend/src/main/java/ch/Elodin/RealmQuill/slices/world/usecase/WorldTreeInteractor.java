package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.ClanRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.LocationRow;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.NpcRow;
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
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Builds the World tree of a campaign: settlements with their shops, clans and quests,
 * the members and staff as NPC nodes, then all quests, the entries without settlement and all NPCs.
 */
@Service
public class WorldTreeInteractor {

    static final String SETTLEMENTS = "Ortschaften";
    static final String SHOPS = "Shops";
    static final String CLANS = "Clans";
    static final String QUESTS = "Quests";
    static final String SHOPS_WITHOUT_SETTLEMENT = "Shops ohne Ort";
    static final String CLANS_WITHOUT_SETTLEMENT = "Clans ohne Ort";
    static final String ALL_QUESTS = "Alle Quests";
    static final String ALL_NPCS = "Alle NPCs";
    static final String QUEST_LINE_PREFIX = "Questreihe: ";
    /** subtype of a quest line group: the tree offers "change order" and "index note" for it. */
    static final String QUEST_LINE = "QUEST_LINE";

    private static final Comparator<WorldNodeDTO> BY_NAME = Comparator.comparing(
            WorldNodeDTO::name, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));

    private final CampaignGateway campaignGateway;
    private final WorldTreeGateway treeGateway;

    public WorldTreeInteractor(CampaignGateway campaignGateway, WorldTreeGateway treeGateway) {
        this.campaignGateway = campaignGateway;
        this.treeGateway = treeGateway;
    }

    @Transactional(readOnly = true)
    public WorldNodeDTO getTree(int campaignId) {
        final Campaign campaign = campaignGateway.getById(campaignId);
        return build(campaign, treeGateway.findLocations(campaignId), treeGateway.findShops(campaignId),
                treeGateway.findClans(campaignId), treeGateway.findQuests(campaignId), treeGateway.findNpcs(campaignId));
    }

    WorldNodeDTO build(Campaign campaign, List<LocationRow> locations, List<ShopRow> shops, List<ClanRow> clans,
                       List<QuestRow> quests, List<NpcRow> npcs) {
        final Map<Integer, List<WorldNodeDTO>> npcsByShop = npcNodesBy(npcs, NpcRow::shopId);
        final Map<Integer, List<WorldNodeDTO>> npcsByClan = npcNodesBy(npcs, NpcRow::clanId);
        final List<List<QuestRow>> questLines = QuestLines.of(quests);
        final Map<Integer, String> linePositions = QuestLines.positions(questLines);

        final List<WorldNodeDTO> settlements = locations.stream()
                .map(location -> settlement(location, shops, clans, quests, npcsByShop, npcsByClan, linePositions))
                .sorted(BY_NAME)
                .toList();

        final List<WorldNodeDTO> children = new ArrayList<>();
        addGroup(children, SETTLEMENTS, WorldNodeType.CITY, settlements);
        // Quests also stand at the top level (with and without settlement), so that a quest line is easy to follow.
        addGroup(children, ALL_QUESTS, WorldNodeType.QUEST, allQuests(quests, questLines, linePositions));
        addGroup(children, SHOPS_WITHOUT_SETTLEMENT, WorldNodeType.SHOP,
                shopNodes(shops, shop -> shop.locationId() == null, npcsByShop));
        addGroup(children, CLANS_WITHOUT_SETTLEMENT, WorldNodeType.CLAN,
                clanNodes(clans, clan -> clan.locationId() == null, npcsByClan));
        addGroup(children, ALL_NPCS, WorldNodeType.NPC, npcs.stream().map(WorldTreeInteractor::npcNode).sorted(BY_NAME).toList());
        return WorldNodeDTO.entity(WorldNodeType.CAMPAIGN, campaign.getId(), campaign.getCampaignName(), null, children);
    }

    private WorldNodeDTO settlement(LocationRow location, List<ShopRow> shops, List<ClanRow> clans,
                                    List<QuestRow> quests, Map<Integer, List<WorldNodeDTO>> npcsByShop,
                                    Map<Integer, List<WorldNodeDTO>> npcsByClan, Map<Integer, String> linePositions) {
        final Predicate<Integer> here = id -> id != null && id == location.locationId();
        final List<WorldNodeDTO> children = new ArrayList<>();
        addGroup(children, SHOPS, WorldNodeType.SHOP, shopNodes(shops, shop -> here.test(shop.locationId()), npcsByShop));
        addGroup(children, CLANS, WorldNodeType.CLAN, clanNodes(clans, clan -> here.test(clan.locationId()), npcsByClan));
        addGroup(children, QUESTS, WorldNodeType.QUEST,
                questNodes(quests, quest -> here.test(quest.locationId()), linePositions));

        final boolean isCity = location.cityId() != null;
        return WorldNodeDTO.entity(
                isCity ? WorldNodeType.CITY : WorldNodeType.VILLAGE,
                isCity ? location.cityId() : location.villageId(),
                isCity ? location.cityName() : location.villageName(),
                isCity ? location.cityNoteId() : location.villageNoteId(),
                children);
    }

    private List<WorldNodeDTO> shopNodes(List<ShopRow> shops, Predicate<ShopRow> filter,
                                         Map<Integer, List<WorldNodeDTO>> npcsByShop) {
        return shops.stream().filter(filter)
                .map(shop -> new WorldNodeDTO(WorldNodeType.SHOP, shop.id(), shop.name(), shop.noteId(), null,
                        shop.shopType(), npcsByShop.getOrDefault(shop.id(), List.of())))
                .sorted(BY_NAME)
                .toList();
    }

    private List<WorldNodeDTO> clanNodes(List<ClanRow> clans, Predicate<ClanRow> filter,
                                         Map<Integer, List<WorldNodeDTO>> npcsByClan) {
        return clans.stream().filter(filter)
                .map(clan -> WorldNodeDTO.entity(WorldNodeType.CLAN, clan.id(), clan.name(), clan.noteId(),
                        npcsByClan.getOrDefault(clan.id(), List.of())))
                .sorted(BY_NAME)
                .toList();
    }

    private List<WorldNodeDTO> questNodes(List<QuestRow> quests, Predicate<QuestRow> filter,
                                          Map<Integer, String> linePositions) {
        return quests.stream().filter(filter)
                .map(quest -> questNode(quest, linePositions))
                .sorted(BY_NAME)
                .toList();
    }

    /** Quest lines as groups in their order (subtype = position in the line), then the single quests. */
    private List<WorldNodeDTO> allQuests(List<QuestRow> quests, List<List<QuestRow>> lines,
                                         Map<Integer, String> linePositions) {
        final List<WorldNodeDTO> nodes = new ArrayList<>();
        lines.forEach(line -> nodes.add(new WorldNodeDTO(WorldNodeType.GROUP, null, QUEST_LINE_PREFIX + line.getFirst().name(),
                null, WorldNodeType.QUEST, QUEST_LINE, line.stream().map(quest -> questNode(quest, linePositions)).toList())));
        nodes.addAll(questNodes(quests, quest -> !linePositions.containsKey(quest.id()), linePositions));
        return nodes;
    }

    private static WorldNodeDTO questNode(QuestRow quest, Map<Integer, String> linePositions) {
        return new WorldNodeDTO(WorldNodeType.QUEST, quest.id(), quest.name(), quest.noteId(), null,
                linePositions.get(quest.id()), List.of());
    }

    private static Map<Integer, List<WorldNodeDTO>> npcNodesBy(List<NpcRow> npcs, Function<NpcRow, Integer> key) {
        return npcs.stream()
                .filter(npc -> key.apply(npc) != null)
                .collect(Collectors.groupingBy(key, Collectors.mapping(WorldTreeInteractor::npcNode,
                        Collectors.collectingAndThen(Collectors.toList(),
                                nodes -> nodes.stream().sorted(BY_NAME).toList()))));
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

    private static void addGroup(List<WorldNodeDTO> target, String name, WorldNodeType childType,
                                 List<WorldNodeDTO> children) {
        if (!children.isEmpty()) {
            target.add(WorldNodeDTO.group(name, childType, children));
        }
    }
}
