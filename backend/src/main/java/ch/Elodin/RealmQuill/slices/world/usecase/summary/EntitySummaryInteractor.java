package ch.Elodin.RealmQuill.slices.world.usecase.summary;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.entity.Familienclan;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.quest.entity.EnumQuest;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopRelations;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopType;
import ch.Elodin.RealmQuill.slices.world.entity.GovernmentType;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.usecase.NpcWorkplace;
import ch.Elodin.RealmQuill.slices.world.usecase.SettlementLocator;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Summary above the note of an entry (like the properties of an Obsidian note): the facts that change
 * during a campaign, editable in place. Each type has its own fields; options come from the same campaign.
 */
@Service
public class EntitySummaryInteractor {

    static final String NONE = "";
    private static final String YES = "Ja";
    private static final String NO = "Nein";
    private static final List<SummaryOption> YES_NO = List.of(new SummaryOption("true", YES), new SummaryOption("false", NO));
    private static final Comparator<SummaryOption> BY_LABEL =
            Comparator.comparing(SummaryOption::label, String.CASE_INSENSITIVE_ORDER);

    private final EntityGatewayCatalog gatewayCatalog;
    private final WorldTreeGateway treeGateway;
    private final SettlementLocator settlementLocator;
    private final NpcWorkplace npcWorkplace;

    public EntitySummaryInteractor(EntityGatewayCatalog gatewayCatalog, WorldTreeGateway treeGateway,
                                   SettlementLocator settlementLocator, NpcWorkplace npcWorkplace) {
        this.gatewayCatalog = gatewayCatalog;
        this.treeGateway = treeGateway;
        this.settlementLocator = settlementLocator;
        this.npcWorkplace = npcWorkplace;
    }

    @Transactional(readOnly = true)
    public EntitySummaryDTO get(int campaignId, WorldNodeType type, int id) {
        final List<SummaryField> fields = switch (type) {
            case NPC -> npcFields(campaignId, gateway(Npc.class).getById(id));
            case SHOP -> shopFields(campaignId, gateway(Shop.class).getById(id));
            case CLAN -> clanFields(campaignId, gateway(Clan.class).getById(id));
            case QUEST -> questFields(campaignId, gateway(Quest.class).getById(id));
            case CITY, VILLAGE -> settlementFields(settlementLocator.locate(campaignId, type, id));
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
            case NPC -> gateway(Npc.class).modify(id, npc -> values.forEach((key, value) -> setNpc(npc, key, value)));
            case SHOP -> gateway(Shop.class).modify(id, shop -> values.forEach((key, value) -> setShop(campaignId, shop, key, value)));
            case CLAN -> gateway(Clan.class).modify(id, clan -> values.forEach((key, value) -> setClan(campaignId, clan, key, value)));
            case QUEST -> gateway(Quest.class).modify(id, quest -> values.forEach((key, value) -> setQuest(campaignId, quest, key, value)));
            case CITY, VILLAGE -> {
                final Location location = settlementLocator.locate(campaignId, type, id);
                values.forEach((key, value) -> setSettlement(location, key, value));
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
                SummaryField.select("shop", "Arbeitsort", shop == null ? NONE : String.valueOf(shop.getShopId()),
                        shopOptions(campaignId)));
    }

    private void setNpc(Npc npc, String key, String value) {
        switch (key) {
            case "age" -> npc.setNpc_age(number(value));
            case "clan" -> npc.setClan(isEmpty(value) ? null : gateway(Clan.class).getById(Integer.parseInt(value)));
            case "clanPosition" -> npc.setClan_position(isEmpty(value) ? null : value.trim());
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
                SummaryField.select("place", "Ort", SettlementLocator.keyOf(clan.getLocation()), settlementOptions(campaignId)),
                SummaryField.select("familyClan", "Familienclan",
                        clan.getIsFamilyClan() == null ? NONE : String.valueOf(clan.getIsFamilyClan() == Familienclan.Y),
                        withNone(YES_NO.stream())));
    }

    private void setClan(int campaignId, Clan clan, String key, String value) {
        switch (key) {
            case "place" -> clan.setLocation(settlementLocator.locate(campaignId, value));
            case "familyClan" -> clan.setIsFamilyClan(isEmpty(value) ? null : Boolean.parseBoolean(value) ? Familienclan.Y : Familienclan.N);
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
                SummaryField.select("place", "Ort", SettlementLocator.keyOf(quest.getQuestlocation()), settlementOptions(campaignId)),
                SummaryField.number("rewardGold", "Belohnung (Gold)", quest.getPrice_gold()),
                SummaryField.text("rewardItem", "Belohnung (Gegenstand)", Objects.toString(quest.getPrice_item(), NONE)),
                SummaryField.select("previousQuest", "Vorherige Quest (Questreihe)",
                        quest.getPreviousQuest() == null ? NONE : String.valueOf(quest.getPreviousQuest().getQuestID()), previous));
    }

    private void setQuest(int campaignId, Quest quest, String key, String value) {
        switch (key) {
            case "status" -> quest.setStatus(isEmpty(value) ? null : EnumQuest.fromString(value));
            case "active" -> quest.setActive(Boolean.parseBoolean(value));
            case "place" -> quest.setQuestlocation(settlementLocator.locate(campaignId, value));
            case "rewardGold" -> quest.setPrice_gold(number(value));
            case "rewardItem" -> quest.setPrice_item(isEmpty(value) ? null : value.trim());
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

    // City and village (the facts are on the location)

    private List<SummaryField> settlementFields(Location location) {
        final List<SummaryOption> governments = withNone(gateway(GovernmentType.class).findAll().stream()
                .map(government -> new SummaryOption(String.valueOf(government.getId()), String.valueOf(government.getName()))));
        return List.of(
                SummaryField.select("government", "Regierungsform",
                        location.getGovernmentType() == null ? NONE : String.valueOf(location.getGovernmentType().getId()), governments),
                SummaryField.number("reputation", "Ansehen der Gruppe", location.getSettlementReputation()));
    }

    private void setSettlement(Location location, String key, String value) {
        switch (key) {
            case "government" -> location.setGovernmentType(isEmpty(value) ? null : gateway(GovernmentType.class).getById(Integer.parseInt(value)));
            case "reputation" -> location.setSettlementReputation(Objects.requireNonNullElse(number(value), 0));
            default -> throw new IllegalArgumentException("Feld nicht aenderbar: " + key);
        }
    }

    // Options

    private List<SummaryOption> clanOptions(int campaignId) {
        return withNone(treeGateway.findClans(campaignId).stream()
                .map(row -> new SummaryOption(String.valueOf(row.id()), Objects.toString(row.name(), "Clan " + row.id()))));
    }

    private List<SummaryOption> shopOptions(int campaignId) {
        return withNone(treeGateway.findShops(campaignId).stream()
                .map(row -> new SummaryOption(String.valueOf(row.id()), Objects.toString(row.name(), "Shop " + row.id()))));
    }

    private List<SummaryOption> settlementOptions(int campaignId) {
        return withNone(treeGateway.findLocations(campaignId).stream().map(row -> row.cityId() != null
                ? new SummaryOption(SettlementLocator.keyOf(WorldNodeType.CITY, row.cityId()), row.cityName())
                : new SummaryOption(SettlementLocator.keyOf(WorldNodeType.VILLAGE, row.villageId()), row.villageName())));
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
