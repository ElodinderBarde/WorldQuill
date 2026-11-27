package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.model.request.PageQuery;
import ch.Elodin.RealmQuill.core.usecase.model.response.PageResult;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;

import java.util.List;

public interface NpcGateway extends EntityGateway<Npc, Integer> {

    List<Npc> findEmployeesByShopId(Integer shopId);

    List<Npc> findCustomersByShopId(Integer shopId);

    List<Npc> findByClanId(int clanId);

    List<Npc> findByCampaignId(int campaignId);

    /** Filters in the database and returns one page in a stable order. */
    PageResult<Npc> findPage(NpcFilterRequest filter, PageQuery page);

    List<String> findClanPositionNames();

    List<String> findUsedClassNames();
}
