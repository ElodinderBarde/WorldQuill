package ch.Elodin.RealmQuill.slices.npc.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.core.usecase.model.request.PageQuery;
import ch.Elodin.RealmQuill.core.usecase.model.response.PageResult;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.framework.persistence.NpcRepository;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGateway;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;

import org.springframework.data.domain.Sort;

import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class JpaNpcGateway extends JpaEntityGateway<Npc, Integer> implements NpcGateway {

    private final NpcRepository repository;

    public JpaNpcGateway(NpcRepository repository) {
        super(repository, Npc.class);
        this.repository = repository;
    }

    @Override
    public List<Npc> findEmployeesByShopId(Integer shopId) {
        return repository.findEmployeesByShopId(shopId);
    }

    @Override
    public List<Npc> findCustomersByShopId(Integer shopId) {
        return repository.findCustomersByShopId(shopId);
    }

    @Override
    public List<Npc> findWithHome() {
        return repository.findWithHome();
    }

    @Override
    public List<Integer> findOwnIds(Collection<Integer> npcIds) {
        return repository.findOwnIds(npcIds);
    }

    @Override
    public Set<NameKey> findUsedNames() {
        return repository.findUsedNameIds().stream()
                .map(row -> new NameKey(((Number) row[0]).intValue(), ((Number) row[1]).intValue()))
                .collect(Collectors.toSet());
    }

    @Override
    public long countByShopRelationId(int relationId) {
        return repository.countByShopRelationId(relationId);
    }

    @Override
    public List<Npc> findByClanId(int clanId) {
        return repository.findByClanId(clanId);
    }

    @Override
    public List<Npc> findByCampaignId(int campaignId) {
        return repository.findByCampaignId(campaignId);
    }

    @Override
    public PageResult<Npc> findPage(NpcFilterRequest filter, PageQuery page) {
        return toPageResult(repository.findAll(NpcSpecifications.matching(filter), pageable(page, Sort.unsorted())));
    }

    @Override
    public List<String> findClanPositionNames() {
        return repository.findClanPositionNames();
    }

    @Override
    public List<String> findUsedClassNames() {
        return repository.findUsedClassNames();
    }
}
