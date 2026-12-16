package ch.Elodin.RealmQuill.slices.auth.framework.security;

import ch.Elodin.RealmQuill.slices.auth.usecase.LoginGuard;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Deletes the login attempts after the retention time once a day. */
@Component
public class LoginAttemptPurgeJob {

    private static final Logger LOG = LoggerFactory.getLogger(LoginAttemptPurgeJob.class);

    private final LoginGuard guard;

    public LoginAttemptPurgeJob(LoginGuard guard) {
        this.guard = guard;
    }

    @Scheduled(cron = "0 30 3 * * *")
    public void purge() {
        final int deleted = guard.purge();
        if (deleted > 0) {
            LOG.info("{} alte Login-Versuche geloescht", deleted);
        }
    }
}
