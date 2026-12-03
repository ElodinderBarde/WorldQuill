package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.npc.entity.NpcDayLocation;

import java.util.List;

public interface NpcDayLocationGateway extends EntityGateway<NpcDayLocation, Integer> {

    List<NpcDayLocation> findByNpc(int npcId);
}
