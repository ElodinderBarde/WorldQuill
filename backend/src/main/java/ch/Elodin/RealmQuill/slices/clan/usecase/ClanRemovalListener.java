package ch.Elodin.RealmQuill.slices.clan.usecase;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;

/**
 * Other slices clean up their references before a clan is deleted. The clan slice does not know these slices,
 * so the dependency stays one-way (reputation and npc depend on clan, not the other way round).
 */
public interface ClanRemovalListener {

    void beforeClanRemoved(Clan clan);
}
