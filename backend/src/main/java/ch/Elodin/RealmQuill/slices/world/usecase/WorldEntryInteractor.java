package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.quest.entity.EnumQuest;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.City;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.Village;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldEntryRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldMoveRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.Objects;
import java.util.function.Function;

/**
 * Creates an entry of the World tree with only a name (the details follow on the pages of the entry):
 * city or village (with its location), shop, clan or quest, in a settlement or without one.
 * NPCs are not created here: the tree uses the NPC generator for them.
 * move() gives an entry a new place (rules: {@link WorldMoveRule}).
 */
@Service
public class WorldEntryInteractor {

    /** Shortest name column of the entries (city, shop, quest: 50 characters). */
    static final int MAX_NAME_LENGTH = 50;
    /** city.citymap is NOT NULL (default ''); the map follows on the city page. */
    private static final String NO_MAP = "";

    private final CampaignGateway campaignGateway;
    private final LocationGateway locationGateway;
    private final EntityGatewayCatalog gatewayCatalog;
    private final SettlementLocator settlementLocator;
    private final NpcWorkplace npcWorkplace;

    public WorldEntryInteractor(CampaignGateway campaignGateway, LocationGateway locationGateway,
                                EntityGatewayCatalog gatewayCatalog, SettlementLocator settlementLocator,
                                NpcWorkplace npcWorkplace) {
        this.campaignGateway = campaignGateway;
        this.locationGateway = locationGateway;
        this.gatewayCatalog = gatewayCatalog;
        this.settlementLocator = settlementLocator;
        this.npcWorkplace = npcWorkplace;
    }

    @Transactional
    public WorldNodeDTO create(int campaignId, WorldEntryRequest request) {
        final Campaign campaign = campaignGateway.getById(campaignId);
        final String name = validName(request.name());
        if (request.type() == null) {
            throw new IllegalArgumentException("Art des Eintrags fehlt.");
        }
        return switch (request.type()) {
            case CITY -> createCity(campaign, name);
            case VILLAGE -> createVillage(campaign, name);
            case SHOP -> createShop(campaign, name, settlementOf(campaignId, request));
            case CLAN -> createClan(campaign, name, settlementOf(campaignId, request));
            case QUEST -> createQuest(campaign, name, settlementOf(campaignId, request));
            default -> throw new IllegalArgumentException(
                    "Im Baum lassen sich nur Stadt, Dorf, Shop, Clan und Quest anlegen.");
        };
    }

    @Transactional
    public void move(int campaignId, WorldNodeType type, int id, WorldMoveRequest request) {
        if (!WorldMoveRule.allows(type, request.parentType())) {
            throw new IllegalArgumentException("Dieser Eintrag laesst sich dort nicht ablegen.");
        }
        campaignGateway.getById(campaignId);
        switch (type) {
            case NPC -> moveNpc(id, request);
            case SHOP -> gateway(Shop.class).modify(id, shop -> shop.setLocation(placeOf(campaignId, request)));
            case CLAN -> gateway(Clan.class).modify(id, clan -> clan.setLocation(placeOf(campaignId, request)));
            case QUEST -> gateway(Quest.class).modify(id, quest -> quest.setQuestlocation(placeOf(campaignId, request)));
            default -> throw new IllegalStateException("Regel ohne Umsetzung: " + type);
        }
    }

    private void moveNpc(int npcId, WorldMoveRequest request) {
        final Npc npc = gateway(Npc.class).getById(npcId);
        if (request.parentType() == WorldNodeType.CLAN) {
            npc.setClan(gateway(Clan.class).getById(request.parentId()));
        } else {
            npcWorkplace.assign(npc, request.parentId());
        }
        gateway(Npc.class).save(npc);
    }

    private Location placeOf(int campaignId, WorldMoveRequest request) {
        return settlementOf(campaignId, new WorldEntryRequest(null, null, request.parentType(), request.parentId()));
    }

    private WorldNodeDTO createCity(Campaign campaign, String name) {
        requireUnused(name, gateway(City.class).findAll(), City::getCityName, "Eine Stadt");
        final City city = new City();
        city.setCityName(name);
        city.setCitymap(NO_MAP);
        final City saved = gateway(City.class).save(city);
        final Location location = new Location();
        location.setCity(saved);
        location.setCampaign(campaign);
        locationGateway.save(location);
        return leaf(WorldNodeType.CITY, saved.getId(), name, saved);
    }

    private WorldNodeDTO createVillage(Campaign campaign, String name) {
        requireUnused(name, gateway(Village.class).findAll(), Village::getName, "Ein Dorf");
        final Village village = new Village();
        village.setName(name);
        final Village saved = gateway(Village.class).save(village);
        final Location location = new Location();
        location.setVillage(saved);
        location.setCampaign(campaign);
        locationGateway.save(location);
        return leaf(WorldNodeType.VILLAGE, saved.getId(), name, saved);
    }

    private WorldNodeDTO createShop(Campaign campaign, String name, Location location) {
        final Shop shop = new Shop();
        shop.setName(name);
        shop.setCampaign(campaign);
        shop.setLocation(location);
        final Shop saved = gateway(Shop.class).save(shop);
        return leaf(WorldNodeType.SHOP, saved.getShopId(), name, saved);
    }

    private WorldNodeDTO createClan(Campaign campaign, String name, Location location) {
        requireUnused(name, gateway(Clan.class).findAll(), Clan::getClan, "Ein Clan");
        final Clan clan = new Clan();
        clan.setClan(name);
        clan.setCampaign(campaign);
        clan.setLocation(location);
        final Clan saved = gateway(Clan.class).save(clan);
        return leaf(WorldNodeType.CLAN, saved.getId(), name, saved);
    }

    private WorldNodeDTO createQuest(Campaign campaign, String name, Location location) {
        final Quest quest = new Quest();
        quest.setQuestName(name);
        quest.setStatus(EnumQuest.offen);
        quest.setCampaign(campaign);
        quest.setQuestlocation(location);
        final Quest saved = gateway(Quest.class).save(quest);
        return leaf(WorldNodeType.QUEST, saved.getQuestID(), name, saved);
    }

    /** Location of the settlement in the request; null without settlement. */
    private Location settlementOf(int campaignId, WorldEntryRequest request) {
        return settlementLocator.locate(campaignId, request.parentType(), request.parentId());
    }

    static String validName(String name) {
        final String trimmed = name == null ? "" : name.trim();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Der Name darf nicht leer sein.");
        }
        if (trimmed.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist laenger als " + MAX_NAME_LENGTH + " Zeichen.");
        }
        return trimmed;
    }

    /** Names of cities, villages and clans are unique per user (database); a clear message instead of an error. */
    private static <T> void requireUnused(String name, Collection<T> existing, Function<T, String> nameOf, String what) {
        if (existing.stream().map(nameOf).filter(Objects::nonNull).anyMatch(name::equalsIgnoreCase)) {
            throw new IllegalArgumentException(what + " mit dem Namen " + name + " existiert bereits.");
        }
    }

    private static WorldNodeDTO leaf(WorldNodeType type, int id, String name, NoteOwner owner) {
        return WorldNodeDTO.leaf(type, id, name, owner.getNoteId());
    }

    private <T> EntityGateway<T, Integer> gateway(Class<T> type) {
        return gatewayCatalog.gatewayFor(type);
    }
}
