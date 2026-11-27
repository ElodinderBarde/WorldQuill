package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;

import java.util.List;

public interface NpcGateway extends EntityGateway<Npc, Integer> {

    List<Npc> findEmployeesByShopId(Integer shopId);

    List<Npc> findCustomersByShopId(Integer shopId);

    List<Npc> findByClanId(int clanId);

    List<Npc> findByCampaignId(int campaignId);
}
