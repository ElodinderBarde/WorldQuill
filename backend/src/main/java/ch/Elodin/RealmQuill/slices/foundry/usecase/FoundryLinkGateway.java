package ch.Elodin.RealmQuill.slices.foundry.usecase;

import ch.Elodin.RealmQuill.slices.foundry.entity.FoundryLink;

import java.util.Optional;

/** Port: stored couplings (one per user). */
public interface FoundryLinkGateway {

    Optional<FoundryLink> findByOwner(long ownerId);

    Optional<FoundryLink> findByTokenHash(String tokenHash);

    /** Replaces an earlier coupling of the same user. */
    FoundryLink replace(FoundryLink link);

    void deleteByOwner(long ownerId);
}
