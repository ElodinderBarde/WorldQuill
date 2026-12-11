package ch.Elodin.RealmQuill.slices.job.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ConflictException;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.exception.VersionConflictException;
import ch.Elodin.RealmQuill.slices.job.entity.BackgroundJob;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.Clock;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Takes jobs from the queue and runs them with their handler, as their owner. The scheduler (framework) decides
 * how many run at the same time; this class holds the rules: result or error, stop, stale jobs, clean up.
 */
public class JobWorker {

    private static final Logger LOG = LoggerFactory.getLogger(JobWorker.class);
    /** A job that a stopped backend left this often goes no more back to the queue (it may stop the backend). */
    static final int MAX_ATTEMPTS = 3;
    static final String INTERNAL_ERROR = "Interner Fehler: Der Auftrag ist abgebrochen. Details stehen im Log des Servers.";
    static final String TOO_MANY_ATTEMPTS = "Abgebrochen: Der Server wurde während des Auftrags mehrmals neu gestartet.";
    static final String UNKNOWN_KIND = "Unbekannte Art von Auftrag: ";
    private static final int MAX_MESSAGE_LENGTH = 500;

    private final BackgroundJobGateway gateway;
    private final Map<String, JobHandler<?>> handlers;
    private final JobIdentity identity;
    private final JobPayloadCodec codec;
    private final Clock clock;
    private final Duration staleAfter;
    private final Duration keepFinished;
    private volatile boolean stopping;

    public JobWorker(BackgroundJobGateway gateway, List<JobHandler<?>> handlers, JobIdentity identity, JobPayloadCodec codec,
                     Clock clock, Duration staleAfter, Duration keepFinished) {
        this.gateway = gateway;
        this.handlers = handlers.stream().collect(Collectors.toMap(JobHandler::kind, Function.identity()));
        this.identity = identity;
        this.codec = codec;
        this.clock = clock;
        this.staleAfter = staleAfter;
        this.keepFinished = keepFinished;
    }

    /** The next job for a free worker thread; empty while the backend stops. */
    public Optional<BackgroundJob> claim() {
        return stopping ? Optional.empty() : gateway.claimNext(clock.instant());
    }

    /** Runs a claimed job to its end: DONE with result, FAILED with message, or back to the queue on a stop. */
    public void execute(BackgroundJob job) {
        final JobHandler<?> handler = handlers.get(job.kind());
        if (handler == null) {
            gateway.fail(job.id(), UNKNOWN_KIND + job.kind(), clock.instant());
            return;
        }
        try {
            final Object result = identity.runAs(job.ownerId(), () -> run(handler, job));
            gateway.finish(job.id(), codec.write(result), clock.instant());
        } catch (JobStoppedException stopped) {
            gateway.requeue(job.id());
            LOG.info("Auftrag {} ({}) wartet wieder: Backend stoppt", job.id(), job.kind());
        } catch (IllegalArgumentException | NotFoundException | ConflictException | ForbiddenException
                 | VersionConflictException userError) {
            gateway.fail(job.id(), limited(userError.getMessage()), clock.instant());
        } catch (RuntimeException unexpected) {
            LOG.error("Auftrag {} ({}) fehlgeschlagen", job.id(), job.kind(), unexpected);
            gateway.fail(job.id(), INTERNAL_ERROR, clock.instant());
        }
    }

    /** No new job, and the running jobs end at their next progress report. */
    public void stop() {
        stopping = true;
    }

    /** Running jobs of a stopped backend wait again, or fail after too many attempts. */
    public void recoverStale() {
        for (final long id : gateway.findStale(clock.instant().minus(staleAfter))) {
            final Optional<BackgroundJob> job = gateway.findById(id);
            if (job.isPresent() && job.get().attempts() >= MAX_ATTEMPTS) {
                gateway.fail(id, TOO_MANY_ATTEMPTS, clock.instant());
            } else {
                gateway.requeue(id);
                LOG.warn("Auftrag {} ohne Lebenszeichen: wartet wieder", id);
            }
        }
    }

    public int deleteOldJobs() {
        return gateway.deleteFinishedBefore(clock.instant().minus(keepFinished));
    }

    private <P> Object run(JobHandler<P> handler, BackgroundJob job) {
        final P payload = codec.read(job.payload(), handler.payloadType());
        return handler.run(payload, (done, total) -> {
            gateway.reportProgress(job.id(), done, total, clock.instant());
            if (stopping) {
                throw new JobStoppedException();
            }
        });
    }

    private static String limited(String message) {
        final String text = message == null || message.isBlank() ? INTERNAL_ERROR : message;
        return text.length() <= MAX_MESSAGE_LENGTH ? text : text.substring(0, MAX_MESSAGE_LENGTH);
    }
}
