package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AccountToken;
import ch.Elodin.RealmQuill.slices.auth.entity.AccountTokenPurpose;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

/** Creates and redeems the one-time tokens of the mails. The database holds only the SHA-256 hash. */
@Component
public class AccountTokens {

    // 256 random bits: guessing is not possible, so the hash needs no salt.
    private static final int TOKEN_BYTES = 32;
    private static final String HASH_ALGORITHM = "SHA-256";
    static final Duration REQUEST_INTERVAL = Duration.ofMinutes(2);

    static final String INVALID_LINK = "Der Link ist ungültig oder abgelaufen. Fordere einen neuen Link an.";

    private final AccountTokenGateway tokenGateway;
    private final Clock clock;
    private final SecureRandom random = new SecureRandom();

    public AccountTokens(AccountTokenGateway tokenGateway, Clock clock) {
        this.tokenGateway = tokenGateway;
        this.clock = clock;
    }

    /** Replaces the older tokens of the same purpose: only the newest link works. */
    public String issue(AppUser user, AccountTokenPurpose purpose, Duration validity) {
        final Instant now = clock.instant();
        tokenGateway.deleteExpiredBefore(now);
        tokenGateway.deleteAllOf(user.getId(), purpose);
        final String rawToken = newRawToken();
        tokenGateway.save(new AccountToken(user.getId(), purpose, hash(rawToken), now, now.plus(validity)));
        return rawToken;
    }

    /** Limit for repeated requests: a click series on "send again" must not fill the mailbox. */
    public boolean issuedRecently(AppUser user, AccountTokenPurpose purpose) {
        return tokenGateway.existsCreatedAfter(user.getId(), purpose, clock.instant().minus(REQUEST_INTERVAL));
    }

    /**
     * Deletes the tokens of this purpose of the user (the link works only once) and returns the user id.
     * @throws IllegalArgumentException when the token is unknown, expired or of another purpose
     */
    public Long redeem(String rawToken, AccountTokenPurpose purpose) {
        final Instant now = clock.instant();
        final AccountToken token = find(rawToken)
                .filter(candidate -> candidate.isRedeemableFor(purpose, now))
                .orElseThrow(() -> new IllegalArgumentException(INVALID_LINK));
        tokenGateway.deleteAllOf(token.getUserId(), purpose);
        return token.getUserId();
    }

    private Optional<AccountToken> find(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return Optional.empty();
        }
        return tokenGateway.findByTokenHash(hash(rawToken));
    }

    private String newRawToken() {
        final byte[] bytes = new byte[TOKEN_BYTES];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    static String hash(String rawToken) {
        try {
            final byte[] digest = MessageDigest.getInstance(HASH_ALGORITHM)
                    .digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            // Every Java runtime must provide SHA-256.
            throw new IllegalStateException(e);
        }
    }
}
