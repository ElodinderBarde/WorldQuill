package ch.Elodin.RealmQuill.slices.job.usecase.model;

import ch.Elodin.RealmQuill.slices.job.entity.JobStatus;

import java.time.Instant;

/**
 * State of a job for the client. queuePosition: 1 = next job, null when the job does not wait.
 * result: the answer of the handler (JSON object), only for DONE.
 */
public record JobDTO(long id, String kind, Long subjectId, JobStatus status, int progressDone, int progressTotal,
                     Integer queuePosition, Object result, String errorMessage, Instant createdAt, Instant finishedAt) {
}
