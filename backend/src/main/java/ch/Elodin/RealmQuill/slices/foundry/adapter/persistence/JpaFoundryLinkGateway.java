package ch.Elodin.RealmQuill.slices.foundry.adapter.persistence;

import ch.Elodin.RealmQuill.slices.foundry.entity.FoundryLink;
import ch.Elodin.RealmQuill.slices.foundry.framework.persistence.FoundryLinkRepository;
import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryLinkGateway;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Component
public class JpaFoundryLinkGateway implements FoundryLinkGateway {

    private final FoundryLinkRepository repository;

    public JpaFoundryLinkGateway(FoundryLinkRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<FoundryLink> findByOwner(long ownerId) {
        return repository.findByOwnerId(ownerId);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<FoundryLink> findByTokenHash(String tokenHash) {
        return repository.findByTokenHash(tokenHash);
    }

    @Override
    @Transactional
    public FoundryLink replace(FoundryLink link) {
        repository.deleteByOwnerId(link.getOwnerId());
        // The unique key on owner_id needs the DELETE in the database before the INSERT.
        repository.flush();
        return repository.save(link);
    }

    @Override
    @Transactional
    public void deleteByOwner(long ownerId) {
        repository.deleteByOwnerId(ownerId);
    }
}
