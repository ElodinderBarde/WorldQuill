package ch.Elodin.RealmQuill.slices.job.usecase;

import ch.Elodin.RealmQuill.slices.job.entity.BackgroundJob;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

/** Port: the queue of the background jobs (table background_job). */
public interface BackgroundJobGateway {

    long create(long ownerId, String kind, Long subjectId, String payload, Instant now);

    Optional<BackgroundJob> findById(long id);

    /** Jobs of the owner that wait or run, or that ended after finishedAfter; newest first, at most limit. */
    List<BackgroundJob> findRecent(long ownerId, String kind, Long subjectId, Instant finishedAfter, int limit);

    boolean existsActive(String kind, long subjectId);

    /**
     * Takes the oldest waiting job of a user without running job and marks it as running. Atomic: two backends
     * (blue/green during an update) never take the same job.
     */
    Optional<BackgroundJob> claimNext(Instant now);

    /** Waiting jobs created before this job: its place in the queue is this count + 1. */
    int countQueuedBefore(long id);

    void reportProgress(long id, int done, int total, Instant now);

    void finish(long id, String result, Instant now);

    void fail(long id, String message, Instant now);

    /** Back to the queue: the backend stops, or the user asks again after an error. */
    void requeue(long id);

    /** Running jobs without heartbeat since staleBefore: their backend stopped. Returns the ids. */
    List<Long> findStale(Instant staleBefore);

    int deleteFinishedBefore(Instant before);
}
