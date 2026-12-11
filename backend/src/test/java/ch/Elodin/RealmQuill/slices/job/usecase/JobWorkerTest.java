package ch.Elodin.RealmQuill.slices.job.usecase;

import ch.Elodin.RealmQuill.slices.job.entity.BackgroundJob;
import ch.Elodin.RealmQuill.slices.job.entity.JobStatus;
import ch.Elodin.RealmQuill.slices.job.framework.JacksonJobPayloadCodec;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.BiFunction;

import static org.assertj.core.api.Assertions.assertThat;

class JobWorkerTest {

    private static final String KIND = "TEST";
    private static final long ALICE = 1L;
    private static final long BOB = 2L;
    private static final Instant NOW = Instant.parse("2026-12-11T12:00:00Z");
    private static final Duration STALE_AFTER = Duration.ofMinutes(5);
    private static final Duration KEEP = Duration.ofDays(7);

    private final InMemoryBackgroundJobGateway gateway = new InMemoryBackgroundJobGateway();
    private final JobPayloadCodec codec = new JacksonJobPayloadCodec();
    private final List<Long> ranAs = new ArrayList<>();
    private BiFunction<Payload, JobProgress, Object> body = (payload, progress) -> Map.of("echo", payload.text());
    private JobWorker worker = workerAt(NOW);

    record Payload(String text) {
    }

    @Test
    void runsTheJobAsItsOwnerAndStoresTheResult() {
        final long id = submit(ALICE, "hallo");

        worker.execute(worker.claim().orElseThrow());

        final BackgroundJob job = gateway.findById(id).orElseThrow();
        assertThat(job.status()).isEqualTo(JobStatus.DONE);
        assertThat(job.result()).isEqualTo("{\"echo\":\"hallo\"}");
        assertThat(ranAs).containsExactly(ALICE);
    }

    @Test
    void oneRunningJobPerUserOthersGoFirst() {
        submit(ALICE, "a1");
        submit(ALICE, "a2");
        final long bobJob = submit(BOB, "b1");

        final BackgroundJob first = worker.claim().orElseThrow();
        final BackgroundJob second = worker.claim().orElseThrow();

        assertThat(first.ownerId()).isEqualTo(ALICE);
        assertThat(second.id()).isEqualTo(bobJob);
        assertThat(worker.claim()).isEmpty();
    }

    @Test
    void messageOfAUserErrorEndsTheJobAsFailed() {
        body = (payload, progress) -> {
            throw new IllegalArgumentException("Die Karte ist nicht live.");
        };
        final long id = submit(ALICE, "x");

        worker.execute(worker.claim().orElseThrow());

        assertThat(gateway.findById(id).orElseThrow().status()).isEqualTo(JobStatus.FAILED);
        assertThat(gateway.findById(id).orElseThrow().errorMessage()).isEqualTo("Die Karte ist nicht live.");
    }

    @Test
    void unexpectedErrorShowsNoInternals() {
        body = (payload, progress) -> {
            throw new IllegalStateException("SQL kaputt");
        };
        final long id = submit(ALICE, "x");

        worker.execute(worker.claim().orElseThrow());

        assertThat(gateway.findById(id).orElseThrow().errorMessage()).isEqualTo(JobWorker.INTERNAL_ERROR);
    }

    @Test
    void stopEndsTheJobAtItsNextProgressReportAndPutsItBack() {
        body = (payload, progress) -> {
            progress.report(1, 3);
            worker.stop();
            progress.report(2, 3);
            return Map.of();
        };
        final long id = submit(ALICE, "x");

        worker.execute(worker.claim().orElseThrow());

        final BackgroundJob job = gateway.findById(id).orElseThrow();
        assertThat(job.status()).isEqualTo(JobStatus.QUEUED);
        assertThat(job.progressDone()).isEqualTo(2);
        assertThat(worker.claim()).isEmpty();
    }

    @Test
    void staleJobWaitsAgainAndFailsAfterTooManyAttempts() {
        final long id = submit(ALICE, "x");
        for (int attempt = 1; attempt <= JobWorker.MAX_ATTEMPTS; ++attempt) {
            worker.claim().orElseThrow();
            workerAt(NOW.plus(STALE_AFTER).plusSeconds(1)).recoverStale();
        }

        final BackgroundJob job = gateway.findById(id).orElseThrow();
        assertThat(job.status()).isEqualTo(JobStatus.FAILED);
        assertThat(job.errorMessage()).isEqualTo(JobWorker.TOO_MANY_ATTEMPTS);
    }

    @Test
    void unknownKindFails() {
        final long id = gateway.create(ALICE, "OTHER", null, "{}", NOW);

        worker.execute(worker.claim().orElseThrow());

        assertThat(gateway.findById(id).orElseThrow().errorMessage()).startsWith(JobWorker.UNKNOWN_KIND);
    }

    @Test
    void deletesOnlyOldFinishedJobs() {
        final long old = submit(ALICE, "x");
        worker.execute(worker.claim().orElseThrow());
        submit(ALICE, "waits");

        assertThat(workerAt(NOW.plus(KEEP).plusSeconds(1)).deleteOldJobs()).isEqualTo(1);
        assertThat(gateway.findById(old)).isEmpty();
    }

    private long submit(long owner, String text) {
        return gateway.create(owner, KIND, null, codec.write(new Payload(text)), NOW);
    }

    private JobWorker workerAt(Instant now) {
        final JobHandler<Payload> handler = new JobHandler<>() {
            @Override
            public String kind() {
                return KIND;
            }

            @Override
            public Class<Payload> payloadType() {
                return Payload.class;
            }

            @Override
            public Object run(Payload payload, JobProgress progress) {
                return body.apply(payload, progress);
            }
        };
        final JobIdentity identity = new JobIdentity() {
            @Override
            public <T> T runAs(long userId, java.util.function.Supplier<T> work) {
                ranAs.add(userId);
                return work.get();
            }
        };
        return new JobWorker(gateway, List.of(handler), identity, codec, Clock.fixed(now, ZoneOffset.UTC), STALE_AFTER, KEEP);
    }
}
