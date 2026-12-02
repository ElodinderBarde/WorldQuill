package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanRemovalListener;

import org.springframework.stereotype.Component;

/** The NPCs of a deleted clan stay; they only lose the clan (npc.clan_id has no ON DELETE rule). */
@Component
public class NpcClanRemoval implements ClanRemovalListener {

    private final NpcGateway npcGateway;

    public NpcClanRemoval(NpcGateway npcGateway) {
        this.npcGateway = npcGateway;
    }

    @Override
    public void beforeClanRemoved(Clan clan) {
        npcGateway.findByClanId(clan.getId()).forEach(npc -> {
            npc.setClan(null);
            npcGateway.save(npc);
        });
    }
}
