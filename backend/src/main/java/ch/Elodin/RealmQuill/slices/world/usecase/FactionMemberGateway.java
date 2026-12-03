package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.FactionMember;

import java.util.List;

public interface FactionMemberGateway extends EntityGateway<FactionMember, Integer> {

    List<FactionMember> findByFaction(int factionId);

    boolean isMember(int factionId, int npcId);
}
