package ch.Elodin.RealmQuill.slices.job.entity;

import java.time.Instant;

/**
 * Long work of a user that runs outside of the web request. kind: which handler runs it; subjectId: the object it
 * works on (for example the map), for the question "runs something for this map?". payload and result: JSON.
 */
public record BackgroundJob(long id, long ownerId, String kind, Long subjectId, JobStatus status, String payload,
                            String result, String errorMessage, int progressDone, int progressTotal, int attempts,
                            Instant createdAt, Instant startedAt, Instant finishedAt) {
}
