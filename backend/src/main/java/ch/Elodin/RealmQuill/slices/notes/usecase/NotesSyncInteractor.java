package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.DefaultUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.notes.entity.NotesDefaults;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesCategory;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopGateway;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.City;
import ch.Elodin.RealmQuill.slices.world.entity.Village;
import ch.Elodin.RealmQuill.slices.world.usecase.CampaignGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.CampaignStructureInitializer;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Mirrors campaigns, settlements, shops, NPCs and clans as folders and notes. */
@Service
public class NotesSyncInteractor implements CampaignStructureInitializer {

    private final NotesStructureBuilder structureBuilder;
    private final AppUserGateway userGateway;
    private final CampaignGateway campaignGateway;
    private final ShopGateway shopGateway;
    private final NpcGateway npcGateway;
    private final EntityGatewayCatalog gatewayCatalog;

    public NotesSyncInteractor(NotesStructureBuilder structureBuilder, AppUserGateway userGateway,
                               CampaignGateway campaignGateway, ShopGateway shopGateway,
                               NpcGateway npcGateway, EntityGatewayCatalog gatewayCatalog) {
        this.structureBuilder = structureBuilder;
        this.userGateway = userGateway;
        this.campaignGateway = campaignGateway;
        this.shopGateway = shopGateway;
        this.npcGateway = npcGateway;
        this.gatewayCatalog = gatewayCatalog;
    }

    @Override
    public void initializeStructure(Campaign campaign) {
        final AppUser user = userGateway.findByUsername(DefaultUser.USERNAME)
                .orElseThrow(() -> new IllegalStateException("User nicht gefunden"));
        final WorldNotesCategory category = structureBuilder.getOrCreateCategory(user);
        final WorldNotesFolder mainFolder = mainFolder(user, category);
        syncCampaignStructure(campaign, user, mainFolder, category);
    }

    public WorldNotesCategory getOrCreateCategory(AppUser user) {
        return structureBuilder.getOrCreateCategory(user);
    }

    @Transactional
    public void fullSync(AppUser user) {
        final WorldNotesCategory category = structureBuilder.getOrCreateCategory(user);
        final WorldNotesFolder mainFolder = mainFolder(user, category);
        for (final Campaign campaign : campaignGateway.findByUserId(user.getId().intValue())) {
            syncCampaign(campaign, user, mainFolder, category);
        }
    }

    @Transactional
    public WorldNotesFolder syncCampaignStructure(Campaign campaign, AppUser user,
                                                  WorldNotesFolder mainFolder, WorldNotesCategory category) {
        final WorldNotesFolder campaignFolder = folder(campaign.getCampaignName(), user, category, mainFolder);
        folder(NotesDefaults.WORLD_NOTES_FOLDER, user, category, campaignFolder);
        folder(NotesDefaults.NPC_FOLDER, user, category, campaignFolder);
        final WorldNotesFolder settlements = folder(NotesDefaults.SETTLEMENTS_FOLDER, user, category, campaignFolder);
        folder(NotesDefaults.CLANS_FOLDER, user, category, campaignFolder);
        folder(NotesDefaults.CITIES_FOLDER, user, category, settlements);
        folder(NotesDefaults.VILLAGES_FOLDER, user, category, settlements);
        folder(NotesDefaults.OTHER_FOLDER, user, category, settlements);
        return campaignFolder;
    }

    private void syncCampaign(Campaign campaign, AppUser user, WorldNotesFolder mainFolder,
                              WorldNotesCategory category) {
        final WorldNotesFolder campaignFolder = syncCampaignStructure(campaign, user, mainFolder, category);
        final WorldNotesFolder settlements = folder(NotesDefaults.SETTLEMENTS_FOLDER, user, category, campaignFolder);
        final WorldNotesFolder cities = folder(NotesDefaults.CITIES_FOLDER, user, category, settlements);
        final WorldNotesFolder villages = folder(NotesDefaults.VILLAGES_FOLDER, user, category, settlements);
        final WorldNotesFolder npcFolder = folder(NotesDefaults.NPC_FOLDER, user, category, campaignFolder);
        final WorldNotesFolder clanFolder = folder(NotesDefaults.CLANS_FOLDER, user, category, campaignFolder);

        for (final City city : gatewayCatalog.<City, Integer>gatewayFor(City.class).findAll()) {
            syncSettlement(city.getCityName(), city.getNotes(), city.getId(), user, category, cities);
        }
        for (final Village village : gatewayCatalog.<Village, Integer>gatewayFor(Village.class).findAll()) {
            syncSettlement(village.getName(), village.getNotes(), village.getId(), user, category, villages);
        }
        for (final Npc npc : npcGateway.findAll()) {
            syncNpcNote(npc, user, category, npcFolder);
        }
        for (final Clan clan : gatewayCatalog.<Clan, Integer>gatewayFor(Clan.class).findAll()) {
            syncClan(clan, user, category, clanFolder);
        }
    }

    // The settlement id is used as location id; this matches the former behaviour and the current data.
    private void syncSettlement(String name, String notes, int settlementId, AppUser user,
                                WorldNotesCategory category, WorldNotesFolder parent) {
        final WorldNotesFolder settlementFolder = folder(name, user, category, parent);
        syncNoteIfPresent(name, notes, settlementFolder, user, category);
        final WorldNotesFolder buildings = folder(NotesDefaults.BUILDINGS_FOLDER, user, category, settlementFolder);
        folder(NotesDefaults.QUESTS_FOLDER, user, category, settlementFolder);
        syncShops(shopGateway.findByLocationId(settlementId), user, category, buildings);
    }

    private void syncShops(List<Shop> shops, AppUser user, WorldNotesCategory category, WorldNotesFolder buildings) {
        final Map<String, WorldNotesFolder> typeFolders = new HashMap<>();
        for (final Shop shop : shops) {
            final String typeName = shop.getShopType() != null ? shop.getShopType().getName() : NotesDefaults.OTHER_FOLDER;
            final WorldNotesFolder typeFolder = typeFolders.computeIfAbsent(typeName,
                    name -> folder(name, user, category, buildings));
            final WorldNotesFolder shopFolder = folder(shop.getName(), user, category, typeFolder);
            syncNoteIfPresent(shop.getName(), shop.getNotes(), shopFolder, user, category);
        }
    }

    private void syncNpcNote(Npc npc, AppUser user, WorldNotesCategory category, WorldNotesFolder npcFolder) {
        if (isBlank(npc.getNotes()) || !hasFullName(npc)) {
            return;
        }
        final String npcName = fullName(npc);
        final WorldNotesFolder npcNoteFolder = folder(npcName, user, category, npcFolder);
        structureBuilder.syncNote(npcName, npc.getNotes(), npcNoteFolder, user, category);
    }

    private void syncClan(Clan clan, AppUser user, WorldNotesCategory category, WorldNotesFolder clanFolder) {
        final WorldNotesFolder thisClanFolder = folder(clan.getClan(), user, category, clanFolder);
        syncNoteIfPresent(clan.getClan(), clan.getClanNotes(), thisClanFolder, user, category);
        final WorldNotesFolder members = folder(NotesDefaults.MEMBERS_FOLDER, user, category, thisClanFolder);
        for (final Npc npc : npcGateway.findByClanId(clan.getId())) {
            if (hasFullName(npc)) {
                syncClanMember(clan, npc, user, category, members);
            }
        }
    }

    private void syncClanMember(Clan clan, Npc npc, AppUser user, WorldNotesCategory category,
                                WorldNotesFolder members) {
        final String npcName = fullName(npc);
        final WorldNotesFolder memberFolder = folder(npcName, user, category, members);
        final String noteTitle = npcName + " (Clan: " + clan.getClan() + ")";
        final String content = isBlank(npc.getNotes())
                ? "Mitglied von " + clan.getClan() + ", als " + npc.getClan_position()
                : npc.getNotes();
        structureBuilder.syncNote(noteTitle, content, memberFolder, user, category);
    }

    private void syncNoteIfPresent(String title, String content, WorldNotesFolder folder,
                                   AppUser user, WorldNotesCategory category) {
        if (!isBlank(content)) {
            structureBuilder.syncNote(title, content, folder, user, category);
        }
    }

    private WorldNotesFolder mainFolder(AppUser user, WorldNotesCategory category) {
        return folder(NotesDefaults.MAIN_FOLDER_NAME, user, category, null);
    }

    private WorldNotesFolder folder(String name, AppUser user, WorldNotesCategory category, WorldNotesFolder parent) {
        return structureBuilder.getOrCreateFolder(name, user, category, parent);
    }

    private boolean hasFullName(Npc npc) {
        return npc.getFirstname() != null && npc.getLastname() != null;
    }

    private String fullName(Npc npc) {
        return npc.getFirstname().getFirstname() + " " + npc.getLastname().getLastname();
    }

    private boolean isBlank(String text) {
        return text == null || text.isBlank();
    }
}
