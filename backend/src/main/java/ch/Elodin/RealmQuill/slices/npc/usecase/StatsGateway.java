package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.Stats;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface StatsGateway extends EntityGateway<Stats, Integer> {

    Optional<Stats> findByNpc(Npc npc);

    /** One query for a whole list instead of one query per NPC. */
    List<Stats> findByNpcs(Collection<Npc> npcs);
}
