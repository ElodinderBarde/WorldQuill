package ch.Elodin.RealmQuill.slices.npc.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.Stats;
import ch.Elodin.RealmQuill.slices.npc.framework.persistence.StatsRepository;
import ch.Elodin.RealmQuill.slices.npc.usecase.StatsGateway;

import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Component
public class JpaStatsGateway extends JpaEntityGateway<Stats, Integer> implements StatsGateway {

    private final StatsRepository repository;

    public JpaStatsGateway(StatsRepository repository) {
        super(repository, Stats.class);
        this.repository = repository;
    }

    @Override
    public Optional<Stats> findByNpc(Npc npc) {
        return repository.findByNpc(npc);
    }

    @Override
    public List<Stats> findByNpcs(Collection<Npc> npcs) {
        return npcs.isEmpty() ? List.of() : repository.findByNpcIn(npcs);
    }
}
