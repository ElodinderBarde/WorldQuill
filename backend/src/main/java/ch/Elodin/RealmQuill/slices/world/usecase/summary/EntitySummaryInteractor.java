package ch.Elodin.RealmQuill.slices.world.usecase.summary;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.entity.Familienclan;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.quest.entity.EnumQuest;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.quest.usecase.QuestReward;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopRelations;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopType;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;
import ch.Elodin.RealmQuill.slices.world.entity.FactionKind;
import ch.Elodin.RealmQuill.slices.world.entity.GovernmentType;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.SiteType;
import ch.Elodin.RealmQuill.slices.world.usecase.PlaceAttachment;
import ch.Elodin.RealmQuill.slices.world.usecase.NpcWorkplace;
import ch.Elodin.RealmQuill.slices.world.usecase.PlaceGroups;
import ch.Elodin.RealmQuill.slices.world.usecase.PlaceNesting;
import ch.Elodin.RealmQuill.slices.world.usecase.SettlementLocator;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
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
 * Summary above the note of an entry (like the properties of an Obsidian note): the facts that change
 * during a campaign, editable in place. Each type has its own fields; options come from the same campaign.
 */
@Service
public class EntitySummaryInteractor {

    static final String NONE = "";
    /** Prefix of a battlemap in a choice of places, so that it is not taken for a city or village. */
    static final String BATTLEMAP_LABEL = "Battlemap · ";
    private static final String YES = "Ja";
    private static final String NO = "Nein";
    private static final List<SummaryOption> YES_NO = List.of(new SummaryOption("true", YES), new SummaryOption("false", NO));
    private static final Comparator<SummaryOption> BY_LABEL =
            Comparator.comparing(SummaryOption::label, String.CASE_INSENSITIVE_ORDER);

    private final EntityGatewayCatalog gatewayCatalog;
    private final WorldTreeGateway treeGateway;
    private final SettlementLocator settlementLocator;
    private final NpcWorkplace npcWorkplace;
    private final PlaceAttachment placeAttachment;

    public EntitySummaryInteractor(EntityGatewayCatalog gatewayCatalog, WorldTreeGateway treeGateway,
                                   SettlementLocator settlementLocator, NpcWorkplace npcWorkplace,
                                   PlaceAttachment placeAttachment) {
        this.gatewayCatalog = gatewayCatalog;
        this.treeGateway = treeGateway;
        this.settlementLocator = settlementLocator;
        this.npcWorkplace = npcWorkplace;
        this.placeAttachment = placeAttachment;
    }

    @Transactional(readOnly = true)
    public EntitySummaryDTO get(int campaignId, WorldNodeType type, int id) {
        final List<SummaryField> fields = switch (type) {
            case NPC -> npcFields(campaignId, gateway(Npc.class).getById(id));
            case SHOP -> shopFields(campaignId, gateway(Shop.class).getById(id));
            case CLAN -> clanFields(campaignId, gateway(Clan.class).getById(id));
            case QUEST -> questFields(campaignId, gateway(Quest.class).getById(id));
            case FACTION -> factionFields(faction(campaignId, id));
            case CITY, VILLAGE, SITE -> settlementFields(campaignId, settlementLocator.locate(campaignId, type, id));
            case BATTLEMAP -> battlemapFields(campaignId, settlementLocator.locate(campaignId, type, id));
            default -> throw new IllegalArgumentException("Dieser Eintrag hat keinen Steckbrief: " + type);
        };
        return new EntitySummaryDTO(type, id, fields);
    }

    /** values: key -> new value ("" = empty). Only the given keys change. */
    @Transactional
    public EntitySummaryDTO update(int campaignId, WorldNodeType type, int id, Map<String, String> values) {
        final Set<String> editable = get(campaignId, type, id).fields().stream()
                .filter(field -> field.kind() != FieldKind.READONLY).map(SummaryField::key)
                .collect(Collectors.toSet());
        values.keySet().stream().filter(key -> !editable.contains(key)).findFirst().ifPresent(key -> {
            throw new IllegalArgumentException("Feld nicht aenderbar: " + key);
        });
        switch (type) {
            case NPC -> gateway(Npc.class).modify(id, npc -> values.forEach((key, value) -> setNpc(campaignId, npc, key, value)));
            case SHOP -> gateway(Shop.class).modify(id, shop -> values.forEach((key, value) -> setShop(campaignId, shop, key, value)));
            case CLAN -> gateway(Clan.class).modify(id, clan -> values.forEach((key, value) -> setClan(campaignId, clan, key, value)));
            case QUEST -> gateway(Quest.class).modify(id, quest -> values.forEach((key, value) -> setQuest(campaignId, quest, key, value)));
            case FACTION -> {
                final Faction faction = faction(campaignId, id);
                values.forEach((key, value) -> setFaction(faction, key, value));
                gateway(Faction.class).save(faction);
            }
            case CITY, VILLAGE, SITE -> {
                final Location location = settlementLocator.locate(campaignId, type, id);
                values.forEach((key, value) -> setSettlement(campaignId, location, key, value));
                gateway(Location.class).save(location);
            }
            case BATTLEMAP -> {
                final Location location = settlementLocator.locate(campaignId, type, id);
                values.forEach((key, value) -> setBattlemap(campaignId, location, key, value));
                gateway(Location.class).save(location);
            }
            default -> throw new IllegalArgumentException("Dieser Eintrag hat keinen Steckbrief: " + type);
        }
        return get(campaignId, type, id);
    }

    // NPC

    private List<SummaryField> npcFields(int campaignId, Npc npc) {
        final ShopRelations relation = npc.getShop_relations_ID();
        final Shop shop = relation == null ? null : relation.getShop();
        return List.of(
                SummaryField.readOnly("race", "Volk", npc.getRace() == null ? NONE : npc.getRace().getRacename()),
                SummaryField.readOnly("gender", "Geschlecht", npc.getGender() == null ? NONE : npc.getGender().getGendername()),
                SummaryField.readOnly("npcClass", "Klasse", npc.getNpcClass() == null ? NONE : npc.getNpcClass().getClassname()),
                SummaryField.number("age", "Alter", npc.getNpc_age()),
                SummaryField.select("clan", "Clan", npc.getClan() == null ? NONE : String.valueOf(npc.getClan().getId()),
                        clanOptions(campaignId)),
                SummaryField.text("clanPosition", "Rolle im Clan", Objects.toString(npc.getClan_position(), NONE)),
                SummaryField.select("place", "Aufenthaltsort", SettlementLocator.keyOf(npc.getLocation()),
                        settlementOptions(campaignId)),
                SummaryField.select("shop", "Arbeitsort", shop == null ? NONE : String.valueOf(shop.getShopId()),
                        shopOptions(campaignId)));
    }

    private void setNpc(int campaignId, Npc npc, String key, String value) {
        switch (key) {
            case "age" -> npc.setNpc_age(number(value));
            case "clan" -> npc.setClan(isEmpty(value) ? null : gateway(Clan.class).getById(Integer.parseInt(value)));
            case "clanPosition" -> npc.setClan_position(isEmpty(value) ? null : value.trim());
            case "place" -> npc.setLocation(settlementLocator.locate(campaignId, value));
            case "shop" -> npcWorkplace.assign(npc, isEmpty(value) ? null : Integer.valueOf(value));
            default -> throw new IllegalArgumentException("Feld nicht aenderbar: " + key);
        }
    }

    // Shop

    private List<SummaryField> shopFields(int campaignId, Shop shop) {
        final List<SummaryOption> types = withNone(gateway(ShopType.class).findAll().stream()
                .map(type -> new SummaryOption(String.valueOf(type.getId()), type.getName())));
        return List.of(
                SummaryField.select("shopType", "Shop-Typ", shop.getShopType() == null ? NONE : String.valueOf(shop.getShopType().getId()), types),
                SummaryField.select("place", "Ort", SettlementLocator.keyOf(shop.getLocation()), settlementOptions(campaignId)));
    }

    private void setShop(int campaignId, Shop shop, String key, String value) {
        switch (key) {
            case "shopType" -> shop.setShopType(isEmpty(value) ? null : gateway(ShopType.class).getById(Integer.parseInt(value)));
            case "place" -> shop.setLocation(settlementLocator.locate(campaignId, value));
            default -> throw new IllegalArgumentException("Feld nicht aenderbar: " + key);
        }
    }

    // Clan

    private List<SummaryField> clanFields(int campaignId, Clan clan) {
        return List.of(
                SummaryField.select("faction", "Fraktion", factionKey(clan.getFaction()), factionOptions(campaignId)),
                SummaryField.select("place", "Ort", SettlementLocator.keyOf(clan.getLocation()), settlementOptions(campaignId)),
                SummaryField.select("familyClan", "Familienclan",
                        clan.getIsFamilyClan() == null ? NONE : String.valueOf(clan.getIsFamilyClan() == Familienclan.Y),
                        withNone(YES_NO.stream())),
                SummaryField.select("historical", "Historisch", String.valueOf(clan.isHistorical()), YES_NO));
    }

    private void setClan(int campaignId, Clan clan, String key, String value) {
        switch (key) {
            case "faction" -> clan.setFaction(isEmpty(value) ? null : faction(campaignId, Integer.parseInt(value)));
            case "place" -> clan.setLocation(settlementLocator.locate(campaignId, value));
            case "familyClan" -> clan.setIsFamilyClan(isEmpty(value) ? null : Boolean.parseBoolean(value) ? Familienclan.Y : Familienclan.N);
            case "historical" -> clan.setHistorical(Boolean.parseBoolean(value));
            default -> throw new IllegalArgumentException("Feld nicht aenderbar: " + key);
        }
    }

    // Quest

    private List<SummaryField> questFields(int campaignId, Quest quest) {
        final List<SummaryOption> statuses = withNone(Stream.of(EnumQuest.values())
                .map(status -> new SummaryOption(status.name(), capitalized(status.name()))));
        final List<SummaryOption> previous = withNone(treeGateway.findQuests(campaignId).stream()
                .filter(row -> row.id() != quest.getQuestID())
                .map(row -> new SummaryOption(String.valueOf(row.id()), Objects.toString(row.name(), "Quest " + row.id()))));
        return List.of(
                SummaryField.select("status", "Status", quest.getStatus() == null ? NONE : quest.getStatus().name(), statuses),
                SummaryField.select("active", "Aktiv", String.valueOf(quest.isActive()), YES_NO),
                SummaryField.select("mainQuest", "Hauptquest", String.valueOf(quest.isMainQuest()), YES_NO),
                SummaryField.select("place", "Ort", SettlementLocator.keyOf(quest.getQuestlocation()), settlementOptions(campaignId)),
                SummaryField.price("rewardCopper", "Belohnung (Geld)", quest.getRewardCopper()),
                SummaryField.readOnly("rewardItem", "Belohnung (Item)",
                        quest.getRewardItem() == null ? NONE : quest.getRewardItem().getItemName()),
                SummaryField.text("rewardText", "Belohnung (weitere)", Objects.toString(quest.getRewardText(), NONE)),
                SummaryField.select("previousQuest", "Vorherige Quest (Questreihe)",
                        quest.getPreviousQuest() == null ? NONE : String.valueOf(quest.getPreviousQuest().getQuestID()), previous));
    }

    private void setQuest(int campaignId, Quest quest, String key, String value) {
        switch (key) {
            case "status" -> quest.setStatus(isEmpty(value) ? null : EnumQuest.fromString(value));
            case "active" -> quest.setActive(Boolean.parseBoolean(value));
            case "mainQuest" -> quest.setMainQuest(Boolean.parseBoolean(value));
            case "place" -> quest.setQuestlocation(settlementLocator.locate(campaignId, value));
            case "rewardCopper" -> quest.setRewardCopper(QuestReward.copper(number(value)));
            case "rewardText" -> quest.setRewardText(isEmpty(value) ? null : value.trim());
            case "previousQuest" -> quest.setPreviousQuest(isEmpty(value) ? null : previousQuestFor(quest, Integer.parseInt(value)));
            default -> throw new IllegalArgumentException("Feld nicht aenderbar: " + key);
        }
    }

    /** A quest line must not run in a circle (A before B before A). */
    private Quest previousQuestFor(Quest quest, int previousId) {
        final Quest previous = gateway(Quest.class).getById(previousId);
        for (Quest current = previous; current != null; current = current.getPreviousQuest()) {
            if (current.getQuestID() == quest.getQuestID()) {
                throw new IllegalArgumentException("Die Questreihe wuerde einen Kreis bilden.");
            }
        }
        return previous;
    }

    // Faction

    private Faction faction(int campaignId, int id) {
        final Faction faction = gateway(Faction.class).getById(id);
        if (faction.getCampaign() == null || faction.getCampaign().getId() != campaignId) {
            throw new IllegalArgumentException("Fraktion nicht in dieser Welt gefunden.");
        }
        return faction;
    }

    private static final List<SummaryOption> FACTION_KINDS = List.of(
            new SummaryOption(FactionKind.POLITICAL.name(), "Politisch"), new SummaryOption(FactionKind.RELIGIOUS.name(), "Religion"));

    private List<SummaryField> factionFields(Faction faction) {
        return List.of(
                SummaryField.readOnly("coreClan", "Kern-Clan", faction.getCoreClan() == null ? NONE : faction.getCoreClan().noteTitle()),
                SummaryField.select("kind", "Art", faction.getKind().name(), FACTION_KINDS),
                SummaryField.select("government", "Regierungsform", governmentKey(faction.getGovernmentType()),
                        governmentOptions()));
    }

    private void setFaction(Faction faction, String key, String value) {
        switch (key) {
            case "kind" -> faction.setKind(FactionKind.valueOf(value));
            case "government" -> faction.setGovernmentType(governmentOf(value));
            default -> throw new IllegalArgumentException("Feld nicht aenderbar: " + key);
        }
    }

    // City, village and other place (the facts are on the location)

    private List<SummaryField> settlementFields(int campaignId, Location location) {
        final List<SummaryField> fields = new ArrayList<>();
        final Location parent = location.getParentLocation();
        if (PlaceNesting.canBeSubPlace(location) || PlaceNesting.isSubPlace(location)) {
            fields.add(SummaryField.select("parent", "Gehört zu", SettlementLocator.keyOf(parent),
                    subPlaceParentOptions(campaignId, location)));
        }
        // A sub-place keeps the faction of its parent (PlaceAttachment): shown, not chosen.
        fields.add(PlaceNesting.isSubPlace(location)
                ? SummaryField.readOnly("faction", "Fraktion", location.getFaction() == null ? NONE : location.getFaction().getName())
                : SummaryField.select("faction", "Fraktion", factionKey(location.getFaction()), politicalFactionOptions(campaignId)));
        if (location.getSite() != null) {
            fields.add(SummaryField.select("siteType", "Ortstyp", siteTypeKey(location.getSite().getSiteType()), SITE_TYPES));
            fields.add(SummaryField.text("siteKind", "Art des Ortes", Objects.toString(location.getSite().getKind(), NONE)));
        }
        fields.add(SummaryField.select("government", "Regierungsform", governmentKey(location.getGovernmentType()),
                governmentOptions()));
        fields.add(SummaryField.number("reputation", "Ansehen der Gruppe", location.getSettlementReputation()));
        if (location.getSite() == null || PlaceNesting.isSubPlace(location)) {
            fields.add(SummaryField.readOnly("subPlaces", "Unterortschaften", names(placeAttachment.subPlacesOf(campaignId, location))));
        }
        fields.add(SummaryField.readOnly("battlemaps", "Battlemaps", names(placeAttachment.battlemapsOf(campaignId, location))));
        return fields;
    }

    /** Names of the places, by name ("" = none). */
    private static String names(List<Location> places) {
        return places.stream()
                .map(Location::toString)
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .collect(Collectors.joining(", "));
    }

    /** Type of a site; "" = other place without type. */
    private static final List<SummaryOption> SITE_TYPES = Stream.concat(
            Stream.of(new SummaryOption(NONE, "Anderer Ort")),
            Arrays.stream(SiteType.values()).map(type -> new SummaryOption(type.name(), type.label()))).toList();

    private static String siteTypeKey(SiteType type) {
        return type == null ? NONE : type.name();
    }

    private static SiteType siteTypeOf(String value) {
        return isEmpty(value) ? null : SiteType.valueOf(value);
    }

    private void setSettlement(int campaignId, Location location, String key, String value) {
        switch (key) {
            case "faction" -> placeAttachment.assignFaction(campaignId, location,
                    isEmpty(value) ? null : politicalFaction(campaignId, Integer.parseInt(value)));
            case "parent" -> {
                if (isEmpty(value)) {
                    placeAttachment.detachSubPlace(campaignId, location, location.getFaction());
                } else {
                    placeAttachment.attachSubPlace(campaignId, location, settlementLocator.locate(campaignId, value));
                }
            }
            case "siteKind" -> location.getSite().setKind(isEmpty(value) ? null : value.trim());
            case "siteType" -> {
                final SiteType type = siteTypeOf(value);
                if (type == null) {
                    PlaceNesting.requireTypeKept(location);
                }
                location.getSite().setSiteType(type);
            }
            case "government" -> location.setGovernmentType(governmentOf(value));
            case "reputation" -> location.setSettlementReputation(Objects.requireNonNullElse(number(value), 0));
            default -> throw new IllegalArgumentException("Feld nicht aenderbar: " + key);
        }
    }

    // Battlemap (part of a place: its faction follows the place)

    private List<SummaryField> battlemapFields(int campaignId, Location location) {
        final Location parent = location.getParentLocation();
        final SummaryField faction = parent == null
                ? SummaryField.select("faction", "Fraktion", factionKey(location.getFaction()), politicalFactionOptions(campaignId))
                : SummaryField.readOnly("faction", "Fraktion", location.getFaction() == null ? NONE : location.getFaction().getName());
        return List.of(
                SummaryField.select("parent", "Gehört zu", SettlementLocator.keyOf(parent), parentOptions(campaignId)),
                faction);
    }

    private void setBattlemap(int campaignId, Location location, String key, String value) {
        switch (key) {
            case "parent" -> {
                if (isEmpty(value)) {
                    placeAttachment.detach(location, location.getFaction());
                } else {
                    placeAttachment.attach(location, settlementLocator.locate(campaignId, value));
                }
            }
            case "faction" -> location.setFaction(isEmpty(value) ? null : politicalFaction(campaignId, Integer.parseInt(value)));
            default -> throw new IllegalArgumentException("Feld nicht aenderbar: " + key);
        }
    }

    private List<SummaryOption> governmentOptions() {
        return withNone(gateway(GovernmentType.class).findAll().stream()
                .map(government -> new SummaryOption(String.valueOf(government.getId()), String.valueOf(government.getName()))));
    }

    private GovernmentType governmentOf(String value) {
        return isEmpty(value) ? null : gateway(GovernmentType.class).getById(Integer.parseInt(value));
    }

    private static String governmentKey(GovernmentType government) {
        return government == null ? NONE : String.valueOf(government.getId());
    }

    private static String factionKey(Faction faction) {
        return faction == null ? NONE : String.valueOf(faction.getId());
    }

    // Options

    private List<SummaryOption> clanOptions(int campaignId) {
        return withNone(treeGateway.findClans(campaignId).stream()
                .map(row -> new SummaryOption(String.valueOf(row.id()), Objects.toString(row.name(), "Clan " + row.id()))));
    }

    /** All factions (clans): a religion carries the word in its label. */
    private List<SummaryOption> factionOptions(int campaignId) {
        return withNone(treeGateway.findFactions(campaignId).stream()
                .map(row -> new SummaryOption(String.valueOf(row.id()),
                        Objects.toString(row.name(), "Fraktion " + row.id()) + (row.religious() ? " (Religion)" : ""))));
    }

    /** Settlements belong only to political factions. */
    private List<SummaryOption> politicalFactionOptions(int campaignId) {
        return withNone(treeGateway.findFactions(campaignId).stream().filter(row -> !row.religious())
                .map(row -> new SummaryOption(String.valueOf(row.id()), Objects.toString(row.name(), "Fraktion " + row.id()))));
    }

    private Faction politicalFaction(int campaignId, int id) {
        final Faction faction = faction(campaignId, id);
        if (faction.getKind() == FactionKind.RELIGIOUS) {
            throw new IllegalArgumentException("Eine Ortschaft gehoert zu einer politischen Fraktion, nicht zu einer Religion.");
        }
        return faction;
    }

    private List<SummaryOption> shopOptions(int campaignId) {
        return withNone(treeGateway.findShops(campaignId).stream()
                .map(row -> new SummaryOption(String.valueOf(row.id()), Objects.toString(row.name(), "Shop " + row.id()))));
    }

    /** Every place of the campaign, grouped like the place lists (PlaceGroups); a battlemap shows its place. */
    private List<SummaryOption> settlementOptions(int campaignId) {
        return placeOptions(campaignId, row -> true);
    }

    /** Places that a battlemap can belong to: cities, villages, hamlets and other places. */
    private List<SummaryOption> parentOptions(int campaignId) {
        return placeOptions(campaignId, row -> row.battlemapId() == null);
    }

    /**
     * Places that the sub-place can belong to: cities, villages and sub-places of the first level (PlaceNesting), not
     * the place itself; a place with sub-places of its own only below a city or village (two levels at most).
     */
    private List<SummaryOption> subPlaceParentOptions(int campaignId, Location location) {
        final Map<Integer, WorldTreeGateway.LocationRow> byId = rowsById(treeGateway.findLocations(campaignId));
        final boolean hasSubPlaces = !placeAttachment.subPlacesOf(campaignId, location).isEmpty();
        return placeOptions(campaignId, row -> {
            if (row.locationId() == location.getId()) {
                return false;
            }
            if (row.cityId() != null || row.villageId() != null) {
                return true;
            }
            final WorldTreeGateway.LocationRow parent = row.parentLocationId() == null ? null : byId.get(row.parentLocationId());
            final boolean firstLevel = row.siteId() != null && parent != null
                    && (parent.cityId() != null || parent.villageId() != null);
            return firstLevel && !hasSubPlaces;
        });
    }

    private static Map<Integer, WorldTreeGateway.LocationRow> rowsById(List<WorldTreeGateway.LocationRow> rows) {
        return rows.stream().collect(Collectors.toMap(WorldTreeGateway.LocationRow::locationId, row -> row,
                (first, second) -> first));
    }

    /** Places that pass the filter, grouped like the place lists; a sub-place follows its parent with its path. */
    private List<SummaryOption> placeOptions(int campaignId, Predicate<WorldTreeGateway.LocationRow> filter) {
        final List<WorldTreeGateway.LocationRow> rows = treeGateway.findLocations(campaignId);
        final Map<Integer, WorldTreeGateway.LocationRow> byId = rowsById(rows);
        final Map<Integer, String> placeNames = rows.stream()
                .collect(Collectors.toMap(WorldTreeGateway.LocationRow::locationId, row -> Objects.toString(row.name(), NONE),
                        (first, second) -> first));
        final Map<Integer, String> factionNames = treeGateway.findFactions(campaignId).stream()
                .filter(row -> !row.religious())
                .collect(Collectors.toMap(WorldTreeGateway.FactionRow::id,
                        row -> Objects.toString(row.name(), "Fraktion " + row.id())));
        final Function<WorldTreeGateway.LocationRow, String> nameOf = row -> settlementOption(row, placeNames).label();
        final List<SummaryOption> result = new ArrayList<>();
        result.add(new SummaryOption(NONE, "-"));
        PlaceGroups.sorted(rows.stream().filter(filter).toList(), factionNames, nameOf, byId).forEach(row -> {
            final SummaryOption option = settlementOption(row, placeNames);
            result.add(new SummaryOption(option.value(), PlaceGroups.pathOf(row, byId, nameOf),
                    PlaceGroups.label(row, factionNames, byId)));
        });
        return result;
    }

    static SummaryOption settlementOption(WorldTreeGateway.LocationRow row, Map<Integer, String> placeNames) {
        if (row.cityId() != null) {
            return new SummaryOption(SettlementLocator.keyOf(WorldNodeType.CITY, row.cityId()), row.cityName());
        }
        if (row.villageId() != null) {
            return new SummaryOption(SettlementLocator.keyOf(WorldNodeType.VILLAGE, row.villageId()), row.villageName());
        }
        if (row.siteId() != null) {
            return new SummaryOption(SettlementLocator.keyOf(WorldNodeType.SITE, row.siteId()), row.siteName());
        }
        final String parentName = row.parentLocationId() == null ? null : placeNames.get(row.parentLocationId());
        return new SummaryOption(SettlementLocator.keyOf(WorldNodeType.BATTLEMAP, row.battlemapId()),
                BATTLEMAP_LABEL + row.battlemapName() + (parentName == null ? "" : " (" + parentName + ")"));
    }

    private static List<SummaryOption> withNone(Stream<SummaryOption> options) {
        final List<SummaryOption> result = new ArrayList<>();
        result.add(new SummaryOption(NONE, "-"));
        options.sorted(BY_LABEL).forEach(result::add);
        return result;
    }

    private static boolean isEmpty(String value) {
        return value == null || value.isBlank();
    }

    private static Integer number(String value) {
        if (isEmpty(value)) {
            return null;
        }
        try {
            return Integer.valueOf(value.trim());
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Keine ganze Zahl: " + value);
        }
    }

    private static String capitalized(String text) {
        return text.isEmpty() ? text : Character.toUpperCase(text.charAt(0)) + text.substring(1);
    }

    private <T> EntityGateway<T, Integer> gateway(Class<T> type) {
        return gatewayCatalog.gatewayFor(type);
    }
}
