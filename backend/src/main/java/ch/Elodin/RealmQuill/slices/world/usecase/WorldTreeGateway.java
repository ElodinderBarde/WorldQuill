package ch.Elodin.RealmQuill.slices.world.usecase;

import java.util.List;

/**
 * Read model of one campaign for the World tree. Only ids, names and note ids are loaded,
 * not the full entities (an NPC alone has about 30 relations).
 */
public interface WorldTreeGateway {

    /** A location is either a city or a village; the other half is null. */
    record LocationRow(int locationId, Integer cityId, String cityName, Long cityNoteId,
                       Integer villageId, String villageName, Long villageNoteId) {
    }

    record ShopRow(int id, String name, Long noteId, Integer locationId, String shopType) {
    }

    record ClanRow(int id, String name, Long noteId, Integer locationId) {
    }

    /** previousQuestId: quest before this one in a quest line (null = first or alone). */
    record QuestRow(int id, String name, Long noteId, Integer locationId, Integer previousQuestId) {
    }

    record NpcRow(int id, String firstName, String lastName, Long noteId, Integer clanId, Integer shopId) {
    }

    List<LocationRow> findLocations(int campaignId);

    List<ShopRow> findShops(int campaignId);

    List<ClanRow> findClans(int campaignId);

    List<QuestRow> findQuests(int campaignId);

    List<NpcRow> findNpcs(int campaignId);
}
