package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AccountToken;
import ch.Elodin.RealmQuill.slices.auth.entity.AccountTokenPurpose;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/** Fake of the port: keeps the tokens in a list, so the tests check the stored state and not single calls. */
class InMemoryAccountTokenGateway implements AccountTokenGateway {

    private final List<AccountToken> tokens = new ArrayList<>();

    @Override
    public Optional<AccountToken> findByTokenHash(String tokenHash) {
        return tokens.stream().filter(token -> token.getTokenHash().equals(tokenHash)).findFirst();
    }

    @Override
    public boolean existsCreatedAfter(Long userId, AccountTokenPurpose purpose, Instant createdAfter) {
        return tokens.stream().anyMatch(token -> token.getUserId().equals(userId)
                && token.getPurpose() == purpose && token.getCreatedAt().isAfter(createdAfter));
    }

    @Override
    public void deleteAllOf(Long userId, AccountTokenPurpose purpose) {
        tokens.removeIf(token -> token.getUserId().equals(userId) && token.getPurpose() == purpose);
    }

    @Override
    public void deleteExpiredBefore(Instant now) {
        tokens.removeIf(token -> token.getExpiresAt().isBefore(now));
    }

    @Override
    public List<AccountToken> findAll() {
        return List.copyOf(tokens);
    }

    @Override
    public Optional<AccountToken> findById(Long id) {
        return Optional.empty();
    }

    @Override
    public AccountToken save(AccountToken entity) {
        tokens.add(entity);
        return entity;
    }

    @Override
    public void delete(AccountToken entity) {
        tokens.remove(entity);
    }

    @Override
    public void deleteById(Long id) {
        throw new UnsupportedOperationException("not used by AccountTokens");
    }

    @Override
    public String entityName() {
        return "AccountToken";
    }
}
