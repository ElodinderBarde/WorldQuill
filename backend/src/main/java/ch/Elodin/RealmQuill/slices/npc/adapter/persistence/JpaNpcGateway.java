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

import java.util.List;

@Component
public class JpaNpcGateway extends JpaEntityGateway<Npc, Integer> implements NpcGateway {

    // Stable order: without it, rows can repeat or go missing between pages.
    private static final Sort LIST_ORDER = Sort.by("npc_ID");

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
    public List<Npc> findByClanId(int clanId) {
        return repository.findByClanId(clanId);
    }

    @Override
    public List<Npc> findByCampaignId(int campaignId) {
        return repository.findByCampaignId(campaignId);
    }

    @Override
    public PageResult<Npc> findPage(NpcFilterRequest filter, PageQuery page) {
        return toPageResult(repository.findAll(NpcSpecifications.matching(filter), pageable(page, LIST_ORDER)));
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
