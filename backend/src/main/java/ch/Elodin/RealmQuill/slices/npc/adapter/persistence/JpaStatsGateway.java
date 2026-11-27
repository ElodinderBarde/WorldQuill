package ch.Elodin.RealmQuill.slices.npc.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.Stats;
import ch.Elodin.RealmQuill.slices.npc.framework.persistence.StatsRepository;
import ch.Elodin.RealmQuill.slices.npc.usecase.StatsGateway;

import org.springframework.stereotype.Component;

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
}
