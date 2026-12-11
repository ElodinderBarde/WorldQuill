package ch.Elodin.RealmQuill.slices.job.usecase;

import ch.Elodin.RealmQuill.slices.job.entity.BackgroundJob;
import ch.Elodin.RealmQuill.slices.job.entity.JobStatus;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** Queue in memory with the same rules as JdbcBackgroundJobGateway (one running job per owner, oldest first). */
public class InMemoryBackgroundJobGateway implements BackgroundJobGateway {

    private final Map<Long, BackgroundJob> jobs = new HashMap<>();
    private final Map<Long, Instant> heartbeats = new HashMap<>();
    private long nextId = 1;

    @Override
    public long create(long ownerId, String kind, Long subjectId, String payload, Instant now) {
        final long id = nextId++;
        jobs.put(id, new BackgroundJob(id, ownerId, kind, subjectId, JobStatus.QUEUED, payload, null, null, 0, 0, 0, now, null, null));
        return id;
    }

    @Override
    public Optional<BackgroundJob> findById(long id) {
        return Optional.ofNullable(jobs.get(id));
    }

    @Override
    public List<BackgroundJob> findRecent(long ownerId, String kind, Long subjectId, Instant finishedAfter, int limit) {
        return jobs.values().stream()
                .filter(job -> job.ownerId() == ownerId)
                .filter(job -> kind == null || kind.equals(job.kind()))
                .filter(job -> subjectId == null || subjectId.equals(job.subjectId()))
                .filter(job -> job.status().isActive() || (job.finishedAt() != null && !job.finishedAt().isBefore(finishedAfter)))
                .sorted(Comparator.comparingLong(BackgroundJob::id).reversed())
                .limit(limit)
                .toList();
    }

    @Override
    public boolean existsActive(String kind, long subjectId) {
        return jobs.values().stream().anyMatch(job -> job.kind().equals(kind) && Objects.equals(job.subjectId(), subjectId)
                && job.status().isActive());
    }

    @Override
    public Optional<BackgroundJob> claimNext(Instant now) {
        final Optional<BackgroundJob> next = jobs.values().stream()
                .filter(job -> job.status() == JobStatus.QUEUED)
                .filter(job -> jobs.values().stream().noneMatch(other -> other.ownerId() == job.ownerId() && other.status() == JobStatus.RUNNING))
                .min(Comparator.comparingLong(BackgroundJob::id));
        next.ifPresent(job -> {
            put(new BackgroundJob(job.id(), job.ownerId(), job.kind(), job.subjectId(), JobStatus.RUNNING, job.payload(), null, null,
                    0, job.progressTotal(), job.attempts() + 1, job.createdAt(), now, null));
            heartbeats.put(job.id(), now);
        });
        return next.flatMap(job -> findById(job.id()));
    }

    @Override
    public int countQueuedBefore(long id) {
        return (int) jobs.values().stream().filter(job -> job.status() == JobStatus.QUEUED && job.id() < id).count();
    }

    @Override
    public void reportProgress(long id, int done, int total, Instant now) {
        final BackgroundJob job = jobs.get(id);
        put(new BackgroundJob(id, job.ownerId(), job.kind(), job.subjectId(), job.status(), job.payload(), job.result(),
                job.errorMessage(), done, total, job.attempts(), job.createdAt(), job.startedAt(), job.finishedAt()));
        heartbeats.put(id, now);
    }

    @Override
    public void finish(long id, String result, Instant now) {
        final BackgroundJob job = jobs.get(id);
        put(new BackgroundJob(id, job.ownerId(), job.kind(), job.subjectId(), JobStatus.DONE, job.payload(), result, null,
                job.progressTotal(), job.progressTotal(), job.attempts(), job.createdAt(), job.startedAt(), now));
    }

    @Override
    public void fail(long id, String message, Instant now) {
        final BackgroundJob job = jobs.get(id);
        put(new BackgroundJob(id, job.ownerId(), job.kind(), job.subjectId(), JobStatus.FAILED, job.payload(), null, message,
                job.progressDone(), job.progressTotal(), job.attempts(), job.createdAt(), job.startedAt(), now));
    }

    @Override
    public void requeue(long id) {
        final BackgroundJob job = jobs.get(id);
        put(new BackgroundJob(id, job.ownerId(), job.kind(), job.subjectId(), JobStatus.QUEUED, job.payload(), null, null,
                job.progressDone(), job.progressTotal(), job.attempts(), job.createdAt(), job.startedAt(), null));
    }

    @Override
    public List<Long> findStale(Instant staleBefore) {
        final List<Long> stale = new ArrayList<>();
        jobs.values().stream().filter(job -> job.status() == JobStatus.RUNNING)
                .filter(job -> heartbeats.getOrDefault(job.id(), Instant.MIN).isBefore(staleBefore))
                .forEach(job -> stale.add(job.id()));
        return stale;
    }

    @Override
    public int deleteFinishedBefore(Instant before) {
        final List<Long> old = jobs.values().stream()
                .filter(job -> !job.status().isActive() && job.finishedAt() != null && job.finishedAt().isBefore(before))
                .map(BackgroundJob::id).toList();
        old.forEach(jobs::remove);
        return old.size();
    }

    private void put(BackgroundJob job) {
        jobs.put(job.id(), job);
    }
}
