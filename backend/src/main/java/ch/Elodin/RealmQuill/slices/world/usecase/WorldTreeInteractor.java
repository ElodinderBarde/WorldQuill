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
 * the members and staff as NPC nodes, then the entries without settlement and all NPCs.
 */
@Service
public class WorldTreeInteractor {

    static final String SETTLEMENTS = "Ortschaften";
    static final String SHOPS = "Shops";
    static final String CLANS = "Clans";
    static final String QUESTS = "Quests";
    static final String SHOPS_WITHOUT_SETTLEMENT = "Shops ohne Ort";
    static final String CLANS_WITHOUT_SETTLEMENT = "Clans ohne Ort";
    static final String QUESTS_WITHOUT_SETTLEMENT = "Quests ohne Ort";
    static final String ALL_NPCS = "Alle NPCs";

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

        final List<WorldNodeDTO> settlements = locations.stream()
                .map(location -> settlement(location, shops, clans, quests, npcsByShop, npcsByClan))
                .sorted(BY_NAME)
                .toList();

        final List<WorldNodeDTO> children = new ArrayList<>();
        addGroup(children, SETTLEMENTS, settlements);
        addGroup(children, SHOPS_WITHOUT_SETTLEMENT,
                shopNodes(shops, shop -> shop.locationId() == null, npcsByShop));
        addGroup(children, CLANS_WITHOUT_SETTLEMENT,
                clanNodes(clans, clan -> clan.locationId() == null, npcsByClan));
        addGroup(children, QUESTS_WITHOUT_SETTLEMENT, questNodes(quests, quest -> quest.locationId() == null));
        addGroup(children, ALL_NPCS, npcs.stream().map(WorldTreeInteractor::npcNode).sorted(BY_NAME).toList());
        return new WorldNodeDTO(WorldNodeType.CAMPAIGN, campaign.getId(), campaign.getCampaignName(), null, children);
    }

    private WorldNodeDTO settlement(LocationRow location, List<ShopRow> shops, List<ClanRow> clans,
                                    List<QuestRow> quests, Map<Integer, List<WorldNodeDTO>> npcsByShop,
                                    Map<Integer, List<WorldNodeDTO>> npcsByClan) {
        final Predicate<Integer> here = id -> id != null && id == location.locationId();
        final List<WorldNodeDTO> children = new ArrayList<>();
        addGroup(children, SHOPS, shopNodes(shops, shop -> here.test(shop.locationId()), npcsByShop));
        addGroup(children, CLANS, clanNodes(clans, clan -> here.test(clan.locationId()), npcsByClan));
        addGroup(children, QUESTS, questNodes(quests, quest -> here.test(quest.locationId())));

        final boolean isCity = location.cityId() != null;
        return new WorldNodeDTO(
                isCity ? WorldNodeType.CITY : WorldNodeType.VILLAGE,
                isCity ? location.cityId() : location.villageId(),
                isCity ? location.cityName() : location.villageName(),
                isCity ? location.cityNoteId() : location.villageNoteId(),
                children);
    }

    private List<WorldNodeDTO> shopNodes(List<ShopRow> shops, Predicate<ShopRow> filter,
                                         Map<Integer, List<WorldNodeDTO>> npcsByShop) {
        return shops.stream().filter(filter)
                .map(shop -> new WorldNodeDTO(WorldNodeType.SHOP, shop.id(), shop.name(), shop.noteId(),
                        npcsByShop.getOrDefault(shop.id(), List.of())))
                .sorted(BY_NAME)
                .toList();
    }

    private List<WorldNodeDTO> clanNodes(List<ClanRow> clans, Predicate<ClanRow> filter,
                                         Map<Integer, List<WorldNodeDTO>> npcsByClan) {
        return clans.stream().filter(filter)
                .map(clan -> new WorldNodeDTO(WorldNodeType.CLAN, clan.id(), clan.name(), clan.noteId(),
                        npcsByClan.getOrDefault(clan.id(), List.of())))
                .sorted(BY_NAME)
                .toList();
    }

    private List<WorldNodeDTO> questNodes(List<QuestRow> quests, Predicate<QuestRow> filter) {
        return quests.stream().filter(filter)
                .map(quest -> WorldNodeDTO.leaf(WorldNodeType.QUEST, quest.id(), quest.name(), quest.noteId()))
                .sorted(BY_NAME)
                .toList();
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

    private static void addGroup(List<WorldNodeDTO> target, String name, List<WorldNodeDTO> children) {
        if (!children.isEmpty()) {
            target.add(WorldNodeDTO.group(name, children));
        }
    }
}
