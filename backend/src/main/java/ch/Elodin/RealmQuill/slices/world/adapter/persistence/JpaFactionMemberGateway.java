package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.FactionMember;
import ch.Elodin.RealmQuill.slices.world.framework.persistence.FactionMemberRepository;
import ch.Elodin.RealmQuill.slices.world.usecase.FactionMemberGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaFactionMemberGateway extends JpaEntityGateway<FactionMember, Integer> implements FactionMemberGateway {

    private final FactionMemberRepository repository;

    public JpaFactionMemberGateway(FactionMemberRepository repository) {
        super(repository, FactionMember.class);
        this.repository = repository;
    }

    @Override
    public List<FactionMember> findByFaction(int factionId) {
        return repository.findByFactionId(factionId);
    }

    @Override
    public boolean isMember(int factionId, int npcId) {
        return repository.isMember(factionId, npcId);
    }
}
