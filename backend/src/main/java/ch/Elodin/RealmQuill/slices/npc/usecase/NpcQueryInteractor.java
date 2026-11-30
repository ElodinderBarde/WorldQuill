package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.model.request.PageQuery;
import ch.Elodin.RealmQuill.core.usecase.model.response.PageResult;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.Stats;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;

import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class NpcQueryInteractor {

    private final NpcGateway npcGateway;
    private final StatsGateway statsGateway;
    private final SubclassGateway subclassGateway;
    private final EntityGatewayCatalog gatewayCatalog;

    public NpcQueryInteractor(NpcGateway npcGateway, StatsGateway statsGateway, SubclassGateway subclassGateway,
                              EntityGatewayCatalog gatewayCatalog) {
        this.npcGateway = npcGateway;
        this.statsGateway = statsGateway;
        this.subclassGateway = subclassGateway;
        this.gatewayCatalog = gatewayCatalog;
    }

    public PageResult<NpcProfile> getPage(NpcFilterRequest filter, PageQuery page) {
        final PageResult<Npc> npcs = npcGateway.findPage(filter, page);
        final Map<Integer, Stats> statsByNpcId = statsByNpcId(npcs.items());
        return npcs.map(npc -> new NpcProfile(npc, statsByNpcId.get(npc.getNpc_ID())));
    }

    public NpcProfile getById(int id) {
        return profile(npcGateway.getById(id));
    }

    public List<NpcProfile> getByClan(int clanId) {
        return profiles(npcGateway.findByClanId(clanId));
    }

    public List<NpcProfile> getByCampaign(int campaignId) {
        return profiles(npcGateway.findByCampaignId(campaignId));
    }

    public List<NpcProfile> getCustomersOfShop(int shopId) {
        return profiles(npcGateway.findCustomersByShopId(shopId));
    }

    public List<NpcProfile> getEmployeesOfShop(int shopId) {
        return profiles(npcGateway.findEmployeesByShopId(shopId));
    }

    public List<String> getRaceNames() {
        return distinctNames(gatewayCatalog.<Race, Integer>gatewayFor(Race.class).findAll(), Race::getRacename);
    }

    public List<String> getSubclassNames() {
        return distinctNames(subclassGateway.findAll(), Subclass::getSubclassname);
    }

    public List<String> getSubclassNamesByClass(String npcClass) {
        if (npcClass == null || npcClass.isBlank()) {
            return Collections.emptyList();
        }
        return distinctNames(subclassGateway.findByClassname(npcClass), Subclass::getSubclassname);
    }

    public List<Subclass> getSubclassesByClassname(String npcClass) {
        return subclassGateway.findByClassname(npcClass);
    }

    public List<Subclass> getSubclassesByClassId(int classId) {
        return subclassGateway.findByClassId(classId);
    }

    public List<String> getClanPositionNames() {
        return npcGateway.findClanPositionNames();
    }

    public List<String> getClassNames() {
        return npcGateway.findUsedClassNames();
    }

    private Map<Integer, Stats> statsByNpcId(List<Npc> npcs) {
        return statsGateway.findByNpcs(npcs).stream()
                .collect(Collectors.toMap(stats -> stats.getNpc().getNpc_ID(), Function.identity(),
                        (first, duplicate) -> first));
    }

    private <T> List<String> distinctNames(List<T> values, Function<T, String> name) {
        return values.stream().map(name).distinct().toList();
    }

    private List<NpcProfile> profiles(List<Npc> npcs) {
        return npcs.stream().map(this::profile).toList();
    }

    private NpcProfile profile(Npc npc) {
        return new NpcProfile(npc, statsGateway.findByNpc(npc).orElse(null));
    }
}
