package ch.Elodin.RealmQuill.slices.foundry.framework.persistence;

import ch.Elodin.RealmQuill.slices.foundry.entity.FoundryLink;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FoundryLinkRepository extends JpaRepository<FoundryLink, Long> {

    Optional<FoundryLink> findByOwnerId(Long ownerId);

    Optional<FoundryLink> findByTokenHash(String tokenHash);

    void deleteByOwnerId(Long ownerId);
}
