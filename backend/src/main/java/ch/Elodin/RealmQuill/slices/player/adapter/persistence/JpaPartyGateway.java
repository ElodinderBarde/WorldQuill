package ch.Elodin.RealmQuill.slices.player.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.player.entity.Party;
import ch.Elodin.RealmQuill.slices.player.framework.persistence.PartyRepository;
import ch.Elodin.RealmQuill.slices.player.usecase.PartyGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaPartyGateway extends JpaEntityGateway<Party, Long> implements PartyGateway {

    private final PartyRepository repository;

    public JpaPartyGateway(PartyRepository repository) {
        super(repository, Party.class);
        this.repository = repository;
    }

    @Override
    public List<Party> findAllOrderedByName() {
        return repository.findAllByOrderByNameAscIdAsc();
    }
}
