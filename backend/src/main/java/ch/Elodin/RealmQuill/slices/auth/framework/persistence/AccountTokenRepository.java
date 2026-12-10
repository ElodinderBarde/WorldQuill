package ch.Elodin.RealmQuill.slices.auth.framework.persistence;

import ch.Elodin.RealmQuill.slices.auth.entity.AccountToken;
import ch.Elodin.RealmQuill.slices.auth.entity.AccountTokenPurpose;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;

@Repository
public interface AccountTokenRepository extends JpaRepository<AccountToken, Long> {

    Optional<AccountToken> findByTokenHash(String tokenHash);

    boolean existsByUserIdAndPurposeAndCreatedAtAfter(Long userId, AccountTokenPurpose purpose, Instant createdAfter);

    @Modifying
    @Query("DELETE FROM AccountToken t WHERE t.userId = :userId AND t.purpose = :purpose")
    void deleteAllOf(@Param("userId") Long userId, @Param("purpose") AccountTokenPurpose purpose);

    @Modifying
    @Query("DELETE FROM AccountToken t WHERE t.expiresAt < :now")
    void deleteExpiredBefore(@Param("now") Instant now);
}
