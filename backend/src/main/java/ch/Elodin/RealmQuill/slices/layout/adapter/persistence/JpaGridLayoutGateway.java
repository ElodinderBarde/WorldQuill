package ch.Elodin.RealmQuill.slices.layout.adapter.persistence;

import ch.Elodin.RealmQuill.slices.layout.entity.GridLayout;
import ch.Elodin.RealmQuill.slices.layout.entity.LayoutPage;
import ch.Elodin.RealmQuill.slices.layout.framework.persistence.GridLayoutRepository;
import ch.Elodin.RealmQuill.slices.layout.usecase.GridLayoutGateway;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class JpaGridLayoutGateway implements GridLayoutGateway {

    private final GridLayoutRepository repository;

    public JpaGridLayoutGateway(GridLayoutRepository repository) {
        this.repository = repository;
    }

    @Override
    public Optional<GridLayout> findByPage(LayoutPage page) {
        return repository.findByPage(page);
    }

    @Override
    public GridLayout save(GridLayout layout) {
        return repository.save(layout);
    }

    @Override
    public void delete(GridLayout layout) {
        repository.delete(layout);
    }
}
