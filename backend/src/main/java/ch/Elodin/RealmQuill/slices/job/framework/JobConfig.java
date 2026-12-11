package ch.Elodin.RealmQuill.slices.job.framework;

import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.job.adapter.persistence.JdbcBackgroundJobGateway;
import ch.Elodin.RealmQuill.slices.job.usecase.BackgroundJobGateway;
import ch.Elodin.RealmQuill.slices.job.usecase.BackgroundJobInteractor;
import ch.Elodin.RealmQuill.slices.job.usecase.JobHandler;
import ch.Elodin.RealmQuill.slices.job.usecase.JobPayloadCodec;
import ch.Elodin.RealmQuill.slices.job.usecase.JobWorker;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.userdetails.UserDetailsService;

import java.time.Clock;
import java.time.Duration;
import java.util.List;

/** Background jobs (app.jobs.*): queue, worker rules, worker threads. */
@Configuration
public class JobConfig {

    @Bean
    public BackgroundJobGateway backgroundJobGateway(JdbcTemplate jdbc) {
        return new JdbcBackgroundJobGateway(jdbc);
    }

    @Bean
    public JobPayloadCodec jobPayloadCodec() {
        return new JacksonJobPayloadCodec();
    }

    @Bean
    public BackgroundJobInteractor backgroundJobInteractor(BackgroundJobGateway gateway, JobPayloadCodec codec,
                                                           CurrentUserGateway currentUser, Clock clock) {
        return new BackgroundJobInteractor(gateway, codec, () -> currentUser.currentUser().getId(), clock);
    }

    @Bean
    public JobWorker jobWorker(BackgroundJobGateway gateway, List<JobHandler<?>> handlers, AppUserGateway users,
                               UserDetailsService userDetails, JobPayloadCodec codec, Clock clock,
                               @Value("${app.jobs.stale-after:PT5M}") Duration staleAfter,
                               @Value("${app.jobs.keep-finished:P7D}") Duration keepFinished) {
        return new JobWorker(gateway, handlers, new SecurityContextJobIdentity(users, userDetails), codec, clock,
                staleAfter, keepFinished);
    }

    /** app.jobs.enabled=false: the backend takes no jobs (for example a second instance only for tests). */
    @Bean
    @ConditionalOnProperty(name = "app.jobs.enabled", havingValue = "true", matchIfMissing = true)
    public JobScheduler jobScheduler(JobWorker worker, @Value("${app.jobs.workers:2}") int workers,
                                     @Value("${app.jobs.shutdown-wait:PT60S}") Duration shutdownWait) {
        return new JobScheduler(worker, workers, shutdownWait);
    }
}
