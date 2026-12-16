package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.model.request.PageQuery;
import ch.Elodin.RealmQuill.core.usecase.model.response.PageResult;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;

import java.util.Collection;
import java.util.List;
import java.util.Set;

public interface NpcGateway extends EntityGateway<Npc, Integer> {

    /** First and last name of an NPC. The database allows each pair once per owner (uq_npc_owner_name). */
    record NameKey(int firstnameId, int lastnameId) {
    }

    /** NPCs with a home marker (residents of a dwelling). */
    List<Npc> findWithHome();

    /** The ids among the given ones that belong to NPCs of the current user. */
    List<Integer> findOwnIds(Collection<Integer> npcIds);

    /** Name pairs of the NPCs of the current user. */
    Set<NameKey> findUsedNames();

    List<Npc> findEmployeesByShopId(Integer shopId);

    List<Npc> findCustomersByShopId(Integer shopId);

    /** Number of NPCs that use this shop relation (old data may share one relation between NPCs). */
    long countByShopRelationId(int relationId);

    List<Npc> findByClanId(int clanId);

    List<Npc> findByCampaignId(int campaignId);

    /** Filters in the database and returns one page in a stable order. */
    PageResult<Npc> findPage(NpcFilterRequest filter, PageQuery page);

    List<String> findClanPositionNames();

    List<String> findUsedClassNames();
}
