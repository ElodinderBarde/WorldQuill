package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;
import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.quest.entity.EnumQuest;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.Battlemap;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.City;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;
import ch.Elodin.RealmQuill.slices.world.entity.FactionKind;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.Site;
import ch.Elodin.RealmQuill.slices.world.entity.SiteType;
import ch.Elodin.RealmQuill.slices.world.entity.Village;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldEntryRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldMoveRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;

/**
 * Creates an entry of the World tree with only a name (the details follow on the pages of the entry):
 * faction; city, village or other place (with its location, in a faction or without one);
 * battlemap (with its location, part of a city, village or other place, or alone in a faction or without one);
 * sub-place: a site with a site type below a city, a village or a sub-place (rules: {@link PlaceNesting});
 * shop, clan or quest, in a settlement or without one.
 * NPCs are not created here: the tree uses the NPC generator for them.
 * move() gives an entry a new place (rules: {@link WorldMoveRule}).
 */
@Service
public class WorldEntryInteractor {

    /** Shortest name column of the entries (city, shop, quest: 50 characters). */
    static final int MAX_NAME_LENGTH = 50;
    /** city.citymap is NOT NULL (default ''); the map follows on the city page. */
    private static final String NO_MAP = "";
    /** Parents of a battlemap or sub-place that mean "without parent". */
    private static final Set<WorldNodeType> FACTION_OR_CAMPAIGN = Set.of(WorldNodeType.FACTION, WorldNodeType.CAMPAIGN);

    private final CampaignGateway campaignGateway;
    private final LocationGateway locationGateway;
    private final EntityGatewayCatalog gatewayCatalog;
    private final SettlementLocator settlementLocator;
    private final NpcWorkplace npcWorkplace;
    private final MapMarkerGateway markerGateway;
    private final EntityNoteUpdater noteUpdater;
    private final PlaceAttachment placeAttachment;

    public WorldEntryInteractor(CampaignGateway campaignGateway, LocationGateway locationGateway,
                                EntityGatewayCatalog gatewayCatalog, SettlementLocator settlementLocator,
                                NpcWorkplace npcWorkplace, MapMarkerGateway markerGateway, EntityNoteUpdater noteUpdater,
                                PlaceAttachment placeAttachment) {
        this.campaignGateway = campaignGateway;
        this.locationGateway = locationGateway;
        this.gatewayCatalog = gatewayCatalog;
        this.settlementLocator = settlementLocator;
        this.npcWorkplace = npcWorkplace;
        this.markerGateway = markerGateway;
        this.noteUpdater = noteUpdater;
        this.placeAttachment = placeAttachment;
    }

    @Transactional
    public WorldNodeDTO create(int campaignId, WorldEntryRequest request) {
        final Campaign campaign = campaignGateway.getById(campaignId);
        final String name = validName(request.name());
        if (request.type() == null) {
            throw new IllegalArgumentException("Art des Eintrags fehlt.");
        }
        return switch (request.type()) {
            case FACTION -> createFaction(campaign, name, request.kind() == null ? FactionKind.POLITICAL : request.kind());
            case CITY -> createCity(campaign, name, settlementFactionOf(campaignId, request.parentType(), request.parentId()));
            case VILLAGE -> createVillage(campaign, name, settlementFactionOf(campaignId, request.parentType(), request.parentId()));
            case SITE -> createSite(campaign, name, request.siteType(), request.parentType(), request.parentId());
            case BATTLEMAP -> createBattlemap(campaign, name, request.parentType(), request.parentId());
            case SHOP -> createShop(campaign, name, settlementOf(campaignId, request));
            case CLAN -> createClan(campaign, name, settlementOf(campaignId, request));
            case QUEST -> createQuest(campaign, name, settlementOf(campaignId, request));
            default -> throw new IllegalArgumentException(
                    "Im Baum lassen sich nur Fraktion, Stadt, Dorf, anderer Ort, Battlemap, Shop, Clan und Quest anlegen.");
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
            case CLAN -> gateway(Clan.class).modify(id, clan -> moveClan(campaignId, clan, request));
            case QUEST -> gateway(Quest.class).modify(id, quest -> quest.setQuestlocation(placeOf(campaignId, request)));
            case CITY, VILLAGE -> placeAttachment.assignFaction(campaignId,
                    settlementLocator.locate(campaignId, type, id),
                    settlementFactionOf(campaignId, request.parentType(), request.parentId()));
            case SITE -> placeSite(campaignId, settlementLocator.locate(campaignId, type, id), request.parentType(),
                    request.parentId());
            case BATTLEMAP -> {
                final Location location = settlementLocator.locate(campaignId, type, id);
                placeBattlemap(campaignId, location, request.parentType(), request.parentId());
                locationGateway.save(location);
            }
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

    /** Into a faction: the clan belongs to it and keeps its settlement. */
    private void moveClan(int campaignId, Clan clan, WorldMoveRequest request) {
        if (request.parentType() == WorldNodeType.FACTION) {
            clan.setFaction(factionOf(campaignId, request.parentType(), request.parentId()));
        } else {
            clan.setLocation(placeOf(campaignId, request));
        }
    }

    private Location placeOf(int campaignId, WorldMoveRequest request) {
        return settlementOf(campaignId, new WorldEntryRequest(null, null, request.parentType(), request.parentId()));
    }

    private WorldNodeDTO createFaction(Campaign campaign, String name, FactionKind kind) {
        requireUnused(name, factionsOf(campaign.getId()), Faction::getName, "Eine Fraktion");
        final Faction faction = new Faction();
        faction.setName(name);
        faction.setCampaign(campaign);
        faction.setKind(kind);
        final Faction saved = gateway(Faction.class).save(faction);
        return leaf(WorldNodeType.FACTION, saved.getId(), name, saved);
    }

    private WorldNodeDTO createCity(Campaign campaign, String name, Faction faction) {
        requireUnused(name, gateway(City.class).findAll(), City::getCityName, "Eine Stadt");
        final City city = new City();
        city.setCityName(name);
        city.setCitymap(NO_MAP);
        final City saved = gateway(City.class).save(city);
        final Location location = new Location();
        location.setCity(saved);
        location.setCampaign(campaign);
        location.setFaction(faction);
        locationGateway.save(location);
        return leaf(WorldNodeType.CITY, saved.getId(), name, saved);
    }

    private WorldNodeDTO createVillage(Campaign campaign, String name, Faction faction) {
        requireUnused(name, gateway(Village.class).findAll(), Village::getName, "Ein Dorf");
        final Village village = new Village();
        village.setName(name);
        final Village saved = gateway(Village.class).save(village);
        final Location location = new Location();
        location.setVillage(saved);
        location.setCampaign(campaign);
        location.setFaction(faction);
        locationGateway.save(location);
        return leaf(WorldNodeType.VILLAGE, saved.getId(), name, saved);
    }

    /**
     * A site in a faction or without one; with a city, village or sub-place as parent a sub-place (needs a site type,
     * checked before anything is stored).
     */
    private WorldNodeDTO createSite(Campaign campaign, String name, SiteType type, WorldNodeType parentType,
                                    Integer parentId) {
        requireUnused(name, gateway(Site.class).findAll(), Site::getName, "Ein Ort");
        final boolean subPlace = parentType != null && !FACTION_OR_CAMPAIGN.contains(parentType);
        final Location parent = subPlace ? settlementLocator.locate(campaign.getId(), parentType, parentId) : null;
        final Faction faction = subPlace ? null : settlementFactionOf(campaign.getId(), parentType, parentId);
        final Site site = new Site();
        site.setName(name);
        site.setSiteType(type);
        final Location location = new Location();
        location.setSite(site);
        location.setCampaign(campaign);
        if (subPlace) {
            PlaceNesting.requireAllowed(location, parent, locationGateway.findByCampaignId(campaign.getId()));
            location.setParentLocation(parent);
            location.setFaction(parent.getFaction());
        } else {
            location.setFaction(faction);
        }
        final Site saved = gateway(Site.class).save(site);
        location.setSite(saved);
        locationGateway.save(location);
        return leaf(WorldNodeType.SITE, saved.getId(), name, saved);
    }

    /**
     * Site moved in the tree: onto a city, village or sub-place = sub-place of it; onto a faction or the campaign =
     * alone in that faction or without faction. A site without parent and without sub-places only changes its faction.
     */
    private void placeSite(int campaignId, Location site, WorldNodeType parentType, Integer parentId) {
        if (parentType != null && !FACTION_OR_CAMPAIGN.contains(parentType)) {
            placeAttachment.attachSubPlace(campaignId, site, settlementLocator.locate(campaignId, parentType, parentId));
            return;
        }
        final Faction faction = settlementFactionOf(campaignId, parentType, parentId);
        if (site.getParentLocation() == null) {
            placeAttachment.assignFaction(campaignId, site, faction);
        } else {
            placeAttachment.detachSubPlace(campaignId, site, faction);
        }
    }

    private WorldNodeDTO createBattlemap(Campaign campaign, String name, WorldNodeType parentType, Integer parentId) {
        requireUnused(name, gateway(Battlemap.class).findAll(), Battlemap::getName, "Eine Battlemap");
        final Battlemap battlemap = new Battlemap();
        battlemap.setName(name);
        final Location location = new Location();
        location.setCampaign(campaign);
        location.setBattlemap(battlemap);
        // Placed before the save, so that a wrong parent stores nothing.
        placeBattlemap(campaign.getId(), location, parentType, parentId);
        final Battlemap saved = gateway(Battlemap.class).save(battlemap);
        location.setBattlemap(saved);
        locationGateway.save(location);
        return leaf(WorldNodeType.BATTLEMAP, saved.getId(), name, saved);
    }

    /** Under a city, village or other place: part of it; under a faction or the campaign: without parent. */
    private void placeBattlemap(int campaignId, Location battlemap, WorldNodeType parentType, Integer parentId) {
        if (parentType == null || FACTION_OR_CAMPAIGN.contains(parentType)) {
            placeAttachment.detach(battlemap, settlementFactionOf(campaignId, parentType, parentId));
        } else {
            placeAttachment.attach(battlemap, settlementLocator.locate(campaignId, parentType, parentId));
        }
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

    /** Faction of the campaign for parentType FACTION; null for CAMPAIGN or no type (= without faction). */
    private Faction factionOf(int campaignId, WorldNodeType parentType, Integer parentId) {
        if (parentType == null || parentType == WorldNodeType.CAMPAIGN) {
            return null;
        }
        if (parentType != WorldNodeType.FACTION || parentId == null) {
            throw new IllegalArgumentException("Eine Ortschaft gehoert in eine Fraktion.");
        }
        final Faction faction = gateway(Faction.class).getById(parentId);
        if (faction.getCampaign() == null || faction.getCampaign().getId() != campaignId) {
            throw new IllegalArgumentException("Fraktion nicht in dieser Welt gefunden.");
        }
        return faction;
    }

    /** A settlement belongs only to a political faction; a religion has clans, not settlements. */
    private Faction settlementFactionOf(int campaignId, WorldNodeType parentType, Integer parentId) {
        final Faction faction = factionOf(campaignId, parentType, parentId);
        if (faction != null && faction.getKind() == FactionKind.RELIGIOUS) {
            throw new IllegalArgumentException("Eine Ortschaft gehoert zu einer politischen Fraktion, nicht zu einer Religion.");
        }
        return faction;
    }

    // Core clan of a faction

    /**
     * Merges the clan into the faction: the clan stays (NPCs keep clan and role) and becomes the core of the faction,
     * so its roles and NPCs stand directly under the faction. The note of the clan is appended to the note of the
     * faction and then deleted.
     */
    @Transactional
    public void mergeClan(int campaignId, int factionId, int clanId) {
        final Faction faction = factionOf(campaignId, WorldNodeType.FACTION, factionId);
        final Clan clan = gateway(Clan.class).getById(clanId);
        if (faction.getCoreClan() != null && faction.getCoreClan().getId() != clanId) {
            throw new IllegalArgumentException("Die Fraktion hat schon einen Kern-Clan. Zuerst den Kern-Clan loesen.");
        }
        final String clanNote = clan.getClanNotes();
        if (clanNote != null && !clanNote.isBlank()) {
            noteUpdater.write(faction, mergedNote(faction.getNotes(), clan.noteTitle(), clanNote));
        }
        noteUpdater.remove(clan);
        clan.setFaction(faction);
        faction.setCoreClan(clan);
        gateway(Clan.class).save(clan);
        gateway(Faction.class).save(faction);
    }

    /** The clan stays a clan of the faction, but no longer its core. */
    @Transactional
    public void releaseCoreClan(int campaignId, int factionId) {
        final Faction faction = factionOf(campaignId, WorldNodeType.FACTION, factionId);
        faction.setCoreClan(null);
        gateway(Faction.class).save(faction);
    }

    /** Note of the faction with the note of the merged clan under its own heading. */
    static String mergedNote(String factionNote, String clanTitle, String clanNote) {
        final String start = factionNote == null || factionNote.isBlank() ? "" : factionNote.stripTrailing() + "\n\n";
        return start + "## Aus dem Clan " + clanTitle + "\n\n" + clanNote.strip() + "\n";
    }

    // Rename and delete (factions and settlements)

    /** New name of a faction, city, village, other place or battlemap; the title of its note follows. */
    @Transactional
    public WorldNodeDTO rename(int campaignId, WorldNodeType type, int id, String newName) {
        final String name = validName(newName);
        return switch (type) {
            case FACTION -> {
                final Faction faction = factionOf(campaignId, WorldNodeType.FACTION, id);
                if (!name.equalsIgnoreCase(faction.getName())) {
                    requireUnused(name, factionsOf(campaignId), Faction::getName, "Eine Fraktion");
                }
                faction.setName(name);
                noteUpdater.write(faction, faction.getNotes());
                yield leaf(WorldNodeType.FACTION, faction.getId(), name, gateway(Faction.class).save(faction));
            }
            case CITY -> {
                final City city = settlementLocator.locate(campaignId, type, id).getCity();
                if (!name.equalsIgnoreCase(city.getCityName())) {
                    requireUnused(name, gateway(City.class).findAll(), City::getCityName, "Eine Stadt");
                }
                city.setCityName(name);
                noteUpdater.write(city, city.getNotes());
                yield leaf(WorldNodeType.CITY, city.getId(), name, gateway(City.class).save(city));
            }
            case VILLAGE -> {
                final Village village = settlementLocator.locate(campaignId, type, id).getVillage();
                if (!name.equalsIgnoreCase(village.getName())) {
                    requireUnused(name, gateway(Village.class).findAll(), Village::getName, "Ein Dorf");
                }
                village.setName(name);
                noteUpdater.write(village, village.getNotes());
                yield leaf(WorldNodeType.VILLAGE, village.getId(), name, gateway(Village.class).save(village));
            }
            case SITE -> {
                final Site site = settlementLocator.locate(campaignId, type, id).getSite();
                if (!name.equalsIgnoreCase(site.getName())) {
                    requireUnused(name, gateway(Site.class).findAll(), Site::getName, "Ein Ort");
                }
                site.setName(name);
                noteUpdater.write(site, site.getNotes());
                yield leaf(WorldNodeType.SITE, site.getId(), name, gateway(Site.class).save(site));
            }
            case BATTLEMAP -> {
                final Battlemap battlemap = settlementLocator.locate(campaignId, type, id).getBattlemap();
                if (!name.equalsIgnoreCase(battlemap.getName())) {
                    requireUnused(name, gateway(Battlemap.class).findAll(), Battlemap::getName, "Eine Battlemap");
                }
                battlemap.setName(name);
                noteUpdater.write(battlemap, battlemap.getNotes());
                yield leaf(WorldNodeType.BATTLEMAP, battlemap.getId(), name, gateway(Battlemap.class).save(battlemap));
            }
            default -> throw new IllegalArgumentException("Nur Fraktionen und Ortschaften lassen sich hier umbenennen.");
        };
    }

    /**
     * Deletes a faction (settlements and clans stay without faction) or a settlement. The shops, clans and quests
     * of a settlement stay without place; its map markers and all notes go with it. Its battlemaps stay without
     * parent in the faction of the settlement. Its sub-places stay: below a deleted sub-place they move up to its
     * parent; below a deleted city, village or other place every sub-place below it stands alone in its faction.
     */
    @Transactional
    public void delete(int campaignId, WorldNodeType type, int id) {
        if (type == WorldNodeType.FACTION) {
            final Faction faction = factionOf(campaignId, WorldNodeType.FACTION, id);
            noteUpdater.remove(faction);
            gateway(Faction.class).delete(faction);
            return;
        }
        if (type != WorldNodeType.CITY && type != WorldNodeType.VILLAGE && type != WorldNodeType.SITE
                && type != WorldNodeType.BATTLEMAP) {
            throw new IllegalArgumentException("Nur Fraktionen und Ortschaften lassen sich hier loeschen.");
        }
        final Location location = settlementLocator.locate(campaignId, type, id);
        // shop.location_ID has no ON DELETE rule; clans, quests and reputations lose the place by the database.
        gateway(Shop.class).findAll().stream()
                .filter(shop -> shop.getLocation() != null && shop.getLocation().getId() == location.getId())
                .forEach(shop -> gateway(Shop.class).modify(shop.getShopId(), changed -> changed.setLocation(null)));
        for (MapMarker marker : markerGateway.findOn(new MapScope.Place(location.getId()))) {
            noteUpdater.remove(marker);
            markerGateway.delete(marker);
        }
        // The database clears the parent as well; done here so that no loaded place points to a deleted row.
        for (Location battlemap : placeAttachment.battlemapsOf(campaignId, location)) {
            placeAttachment.detach(battlemap, battlemap.getFaction());
            locationGateway.save(battlemap);
        }
        releaseSubPlaces(campaignId, location);
        noteUpdater.remove(noteOwnerOf(location));
        locationGateway.delete(location);
        if (location.getCity() != null) gateway(City.class).delete(location.getCity());
        if (location.getVillage() != null) gateway(Village.class).delete(location.getVillage());
        if (location.getSite() != null) gateway(Site.class).delete(location.getSite());
        if (location.getBattlemap() != null) gateway(Battlemap.class).delete(location.getBattlemap());
    }

    /** Sub-places of a deleted place: up to its parent (a deleted sub-place), else alone with their sub-places. */
    private void releaseSubPlaces(int campaignId, Location deleted) {
        final Location grandparent = deleted.getParentLocation();
        for (Location subPlace : placeAttachment.subPlacesOf(campaignId, deleted)) {
            if (grandparent != null) {
                subPlace.setParentLocation(grandparent);
                locationGateway.save(subPlace);
                continue;
            }
            for (Location below : placeAttachment.subPlacesOf(campaignId, subPlace)) {
                below.setParentLocation(null);
                locationGateway.save(below);
            }
            subPlace.setParentLocation(null);
            locationGateway.save(subPlace);
        }
    }

    private static NoteOwner noteOwnerOf(Location location) {
        if (location.getCity() != null) return location.getCity();
        if (location.getVillage() != null) return location.getVillage();
        if (location.getSite() != null) return location.getSite();
        return location.getBattlemap();
    }

    private Collection<Faction> factionsOf(int campaignId) {
        return gateway(Faction.class).findAll().stream()
                .filter(faction -> faction.getCampaign() != null && faction.getCampaign().getId() == campaignId)
                .toList();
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

    /** Names of cities, villages, sites, battlemaps and clans are unique per user, faction names per campaign (database);
     *  a clear message instead of an error. */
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
