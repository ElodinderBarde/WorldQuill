package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AccountToken;
import ch.Elodin.RealmQuill.slices.auth.entity.AccountTokenPurpose;

import java.time.Instant;
import java.util.Optional;

public interface AccountTokenGateway extends EntityGateway<AccountToken, Long> {

    Optional<AccountToken> findByTokenHash(String tokenHash);

    boolean existsCreatedAfter(Long userId, AccountTokenPurpose purpose, Instant createdAfter);

    void deleteAllOf(Long userId, AccountTokenPurpose purpose);

    void deleteExpiredBefore(Instant now);
}
