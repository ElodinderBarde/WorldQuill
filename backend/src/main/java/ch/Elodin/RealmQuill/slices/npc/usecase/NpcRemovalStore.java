package ch.Elodin.RealmQuill.slices.npc.usecase;

import java.util.Collection;

/** Port: deletes NPCs with the rows that point to them (quest links, family, stats, day routine, factions, markers). */
public interface NpcRemovalStore {

    /** The ids are already checked: they belong to the current user. */
    void removeAll(Collection<Integer> npcIds);
}
