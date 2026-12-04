package ch.Elodin.RealmQuill.slices.catalog.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.catalog.entity.CatalogKind;
import ch.Elodin.RealmQuill.slices.catalog.entity.HiddenCatalogEntry;
import ch.Elodin.RealmQuill.slices.catalog.framework.persistence.HiddenCatalogEntryRepository;
import ch.Elodin.RealmQuill.slices.catalog.usecase.HiddenCatalogGateway;

import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.Set;

@Component
public class JpaHiddenCatalogGateway extends JpaEntityGateway<HiddenCatalogEntry, Long> implements HiddenCatalogGateway {

    private final HiddenCatalogEntryRepository repository;

    public JpaHiddenCatalogGateway(HiddenCatalogEntryRepository repository) {
        super(repository, HiddenCatalogEntry.class);
        this.repository = repository;
    }

    @Override
    public Set<Integer> findEntryIds(CatalogKind catalog) {
        return Set.copyOf(repository.findEntryIdsByCatalog(catalog));
    }

    @Override
    public Optional<HiddenCatalogEntry> find(CatalogKind catalog, int entryId) {
        return repository.findByCatalogAndEntryId(catalog, entryId);
    }
}
