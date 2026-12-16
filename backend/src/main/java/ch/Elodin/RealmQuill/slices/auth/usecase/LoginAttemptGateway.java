package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.LoginAttempt;

import java.time.Instant;
import java.util.List;

/** Port: the log of the login attempts. */
public interface LoginAttemptGateway {

    void save(LoginAttempt attempt);

    /** Attempts with WRONG_CREDENTIALS of the name since the time, after its last SUCCESS or UNLOCKED. */
    int countNameFailuresSince(String username, Instant since);

    /** Attempts with WRONG_CREDENTIALS from the IP since the time. */
    int countIpFailuresSince(String ip, Instant since);

    /** All failed attempts since the time. */
    int countFailuresSince(Instant since);

    /** Names with at least minFailures failures since the time (after their last SUCCESS or UNLOCKED). */
    List<String> namesWithFailures(Instant since, int minFailures);

    /** The newest attempts first. */
    List<LoginAttempt> newest(int limit, boolean failedOnly);

    int deleteBefore(Instant time);
}
