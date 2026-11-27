package ch.Elodin.RealmQuill.slices.npc.usecase.model.response;

import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.Stats;

/** NPC with its stats (stats may be null). Input of the NPC read mapper. */
public record NpcProfile(Npc npc, Stats stats) {
}
