package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.EnumRegierungsform;
import ch.Elodin.RealmQuill.slices.world.entity.FactionKind;
import ch.Elodin.RealmQuill.slices.world.entity.FactionMemberRole;
import ch.Elodin.RealmQuill.slices.world.entity.SiteType;

import java.util.List;

/**
 * Read model of one campaign for the World tree. Only ids, names and note ids are loaded,
 * not the full entities (an NPC alone has about 30 relations).
 */
public interface WorldTreeGateway {

    /** Faction of the campaign; governmentType: name of the government type or null. */
    record FactionRow(int id, String name, Long noteId, String governmentType, FactionKind kind, Integer coreClanId) {

        /** For the JPQL projection, which reads the government type as enum. */
        public FactionRow(int id, String name, Long noteId, EnumRegierungsform governmentType, FactionKind kind,
                          Integer coreClanId) {
            this(id, name, noteId, governmentType == null ? null : governmentType.name(), kind, coreClanId);
        }

        public FactionRow(int id, String name, Long noteId, String governmentType, FactionKind kind) {
            this(id, name, noteId, governmentType, kind, null);
        }

        public boolean religious() {
            return kind == FactionKind.RELIGIOUS;
        }
    }

    /** Party of the user (parties belong to the user, not to one campaign). */
    record PartyRow(long id, String name, Long noteId) {
    }

    /** Player character of the user; partyId null = without party. */
    record PlayerRow(long id, String name, Long partyId, Long noteId, Long backstoryNoteId) {
    }

    /**
     * A location is a city, a village, another place (site) or a battlemap; the other parts are null.
     * parentLocationId: place that a battlemap belongs to (null = none). siteType: type of a site (null = none).
     */
    record LocationRow(int locationId, Integer cityId, String cityName, Long cityNoteId,
                       Integer villageId, String villageName, Long villageNoteId,
                       Integer siteId, String siteName, Long siteNoteId, String siteKind, Integer factionId,
                       Integer battlemapId, String battlemapName, Long battlemapNoteId, Integer parentLocationId,
                       SiteType siteType) {

        /** A place without site type. */
        public LocationRow(int locationId, Integer cityId, String cityName, Long cityNoteId,
                           Integer villageId, String villageName, Long villageNoteId,
                           Integer siteId, String siteName, Long siteNoteId, String siteKind, Integer factionId,
                           Integer battlemapId, String battlemapName, Long battlemapNoteId, Integer parentLocationId) {
            this(locationId, cityId, cityName, cityNoteId, villageId, villageName, villageNoteId,
                    siteId, siteName, siteNoteId, siteKind, factionId, battlemapId, battlemapName, battlemapNoteId,
                    parentLocationId, null);
        }

        /** A city, village or site. */
        public LocationRow(int locationId, Integer cityId, String cityName, Long cityNoteId,
                           Integer villageId, String villageName, Long villageNoteId,
                           Integer siteId, String siteName, Long siteNoteId, String siteKind, Integer factionId) {
            this(locationId, cityId, cityName, cityNoteId, villageId, villageName, villageNoteId,
                    siteId, siteName, siteNoteId, siteKind, factionId, null, null, null, null, null);
        }

        /** A site of type HAMLET: a small settlement, listed in a group of its own. */
        public boolean hamlet() {
            return siteId != null && siteType == SiteType.HAMLET;
        }

        /** Name of the city, village, site or battlemap. */
        public String name() {
            if (cityId != null) return cityName;
            if (villageId != null) return villageName;
            if (siteId != null) return siteName;
            return battlemapName;
        }
    }

    record ShopRow(int id, String name, Long noteId, Integer locationId, String shopType) {
    }

    /** historical: the clan no longer exists; the tree shows it in "Historische Clans". */
    record ClanRow(int id, String name, Long noteId, Integer locationId, Integer factionId, boolean historical) {

        public ClanRow(int id, String name, Long noteId, Integer locationId, Integer factionId) {
            this(id, name, noteId, locationId, factionId, false);
        }
    }

    /** Representative or member of a faction (NPC, independent of the clan); title null = none. */
    record FactionMemberRow(int factionId, int npcId, FactionMemberRole role, String title) {
    }

    /** previousQuestId: quest before this one in a quest line (null = first or alone). */
    record QuestRow(int id, String name, Long noteId, Integer locationId, Integer previousQuestId, boolean mainQuest) {
    }

    /** clanPosition: role in the clan (free text); marked: the NPC has a flag symbol. */
    /** locationId: place where the NPC lives or stays (independent of the shop). */
    record NpcRow(int id, String firstName, String lastName, Long noteId, Integer clanId, Integer shopId,
                  String clanPosition, boolean marked, Integer locationId) {
    }

    List<FactionRow> findFactions(int campaignId);

    List<LocationRow> findLocations(int campaignId);

    List<ShopRow> findShops(int campaignId);

    List<ClanRow> findClans(int campaignId);

    List<QuestRow> findQuests(int campaignId);

    List<NpcRow> findNpcs(int campaignId);

    List<FactionMemberRow> findFactionMembers(int campaignId);

    List<PartyRow> findParties();

    List<PlayerRow> findPlayers();
}
