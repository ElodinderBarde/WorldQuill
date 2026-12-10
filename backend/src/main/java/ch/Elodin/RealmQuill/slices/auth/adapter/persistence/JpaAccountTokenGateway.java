package ch.Elodin.RealmQuill.slices.auth.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AccountToken;
import ch.Elodin.RealmQuill.slices.auth.entity.AccountTokenPurpose;
import ch.Elodin.RealmQuill.slices.auth.framework.persistence.AccountTokenRepository;
import ch.Elodin.RealmQuill.slices.auth.usecase.AccountTokenGateway;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Optional;

@Component
public class JpaAccountTokenGateway extends JpaEntityGateway<AccountToken, Long> implements AccountTokenGateway {

    private final AccountTokenRepository repository;

    public JpaAccountTokenGateway(AccountTokenRepository repository) {
        super(repository, AccountToken.class);
        this.repository = repository;
    }

    @Override
    public Optional<AccountToken> findByTokenHash(String tokenHash) {
        return repository.findByTokenHash(tokenHash);
    }

    @Override
    public boolean existsCreatedAfter(Long userId, AccountTokenPurpose purpose, Instant createdAfter) {
        return repository.existsByUserIdAndPurposeAndCreatedAtAfter(userId, purpose, createdAfter);
    }

    @Override
    public void deleteAllOf(Long userId, AccountTokenPurpose purpose) {
        repository.deleteAllOf(userId, purpose);
    }

    @Override
    public void deleteExpiredBefore(Instant now) {
        repository.deleteExpiredBefore(now);
    }
}
