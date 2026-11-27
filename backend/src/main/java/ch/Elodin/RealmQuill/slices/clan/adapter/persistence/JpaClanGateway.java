package ch.Elodin.RealmQuill.slices.clan.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.framework.persistence.ClanRepository;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanGateway;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaClanGateway extends JpaEntityGateway<Clan, Integer> implements ClanGateway {

    private final ClanRepository repository;

    public JpaClanGateway(ClanRepository repository) {
        super(repository, Clan.class);
        this.repository = repository;
    }

    @Override
    public Optional<Clan> findByClan(String clanName) {
        return repository.findByClan(clanName);
    }

    @Override
    public List<String> findAllClanNames() {
        return repository.findAllClanNames();
    }

    @Override
    public List<Clan> findAllFamilienclans() {
        return repository.findAllFamilienclans();
    }

    @Override
    public List<Clan> findAllNonFamilienclans() {
        return repository.findAllNonFamilienclans();
    }
}
