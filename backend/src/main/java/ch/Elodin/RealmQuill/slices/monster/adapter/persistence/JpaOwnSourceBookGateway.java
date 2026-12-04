package ch.Elodin.RealmQuill.slices.monster.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.monster.entity.OwnSourceBook;
import ch.Elodin.RealmQuill.slices.monster.framework.persistence.OwnSourceBookRepository;
import ch.Elodin.RealmQuill.slices.monster.usecase.OwnSourceBookGateway;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaOwnSourceBookGateway extends JpaEntityGateway<OwnSourceBook, Long> implements OwnSourceBookGateway {

    private final OwnSourceBookRepository repository;

    public JpaOwnSourceBookGateway(OwnSourceBookRepository repository) {
        super(repository, OwnSourceBook.class);
        this.repository = repository;
    }

    @Override
    public List<OwnSourceBook> findAllOrderedByName() {
        return repository.findAllByOrderByNameAsc();
    }

    @Override
    public Optional<OwnSourceBook> findByName(String name) {
        return repository.findByName(name);
    }
}
