package ch.Elodin.RealmQuill.slices.npc.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.npc.entity.NpcDayLocation;
import ch.Elodin.RealmQuill.slices.npc.framework.persistence.NpcDayLocationRepository;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcDayLocationGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaNpcDayLocationGateway extends JpaEntityGateway<NpcDayLocation, Integer> implements NpcDayLocationGateway {

    private final NpcDayLocationRepository repository;

    public JpaNpcDayLocationGateway(NpcDayLocationRepository repository) {
        super(repository, NpcDayLocation.class);
        this.repository = repository;
    }

    @Override
    public List<NpcDayLocation> findByNpc(int npcId) {
        return repository.findByNpc(npcId);
    }
}
