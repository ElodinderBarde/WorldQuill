package ch.Elodin.RealmQuill.slices.job.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ConflictException;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.job.entity.BackgroundJob;
import ch.Elodin.RealmQuill.slices.job.entity.JobStatus;
import ch.Elodin.RealmQuill.slices.job.usecase.model.JobDTO;

import java.time.Clock;
import java.time.Duration;
import java.util.List;

/**
 * Background jobs of the current user: submit (from another use case, in its transaction), show the state, try
 * a failed job again. The jobs themselves run in the JobWorker.
 */
public class BackgroundJobInteractor {

    /** Finished jobs stay in the list for this time, so that the page can still show their result. */
    static final Duration RECENT = Duration.ofHours(1);
    static final int MAX_LISTED = 50;
    private static final String ENTITY_NAME = "Auftrag";

    private final BackgroundJobGateway gateway;
    private final JobPayloadCodec codec;
    private final JobOwnerProvider ownerProvider;
    private final Clock clock;

    public BackgroundJobInteractor(BackgroundJobGateway gateway, JobPayloadCodec codec, JobOwnerProvider ownerProvider,
                                   Clock clock) {
        this.gateway = gateway;
        this.codec = codec;
        this.ownerProvider = ownerProvider;
        this.clock = clock;
    }

    /**
     * Puts a job into the queue. A second job for the same object would work on the same data at the same time.
     * @throws ConflictException when a job of this kind waits or runs for subjectId
     */
    public long submit(String kind, Long subjectId, Object payload) {
        if (subjectId != null && gateway.existsActive(kind, subjectId)) {
            throw new ConflictException("Für dieses Objekt läuft schon ein Auftrag. Bitte warte, bis er fertig ist.");
        }
        return gateway.create(ownerProvider.currentUserId(), kind, subjectId, codec.write(payload), clock.instant());
    }

    public JobDTO get(long id) {
        return toDto(ownJob(id));
    }

    /** Waiting and running jobs of the user and the jobs that ended in the last hour; kind and subjectId optional. */
    public List<JobDTO> recent(String kind, Long subjectId) {
        return gateway.findRecent(ownerProvider.currentUserId(), kind, subjectId, clock.instant().minus(RECENT), MAX_LISTED)
                .stream().map(this::toDto).toList();
    }

    /** A failed job waits again. The handlers are repeatable, so the job continues where its data stands. */
    public JobDTO retry(long id) {
        final BackgroundJob job = ownJob(id);
        if (job.status() != JobStatus.FAILED) {
            throw new IllegalArgumentException("Nur ein fehlgeschlagener Auftrag lässt sich wiederholen.");
        }
        gateway.requeue(id);
        return get(id);
    }

    private BackgroundJob ownJob(long id) {
        final BackgroundJob job = gateway.findById(id).orElseThrow(() -> new NotFoundException(ENTITY_NAME, id));
        if (job.ownerId() != ownerProvider.currentUserId()) {
            throw new ForbiddenException("Dieser Auftrag gehört einem anderen Benutzer.");
        }
        return job;
    }

    private JobDTO toDto(BackgroundJob job) {
        final Integer queuePosition = job.status() == JobStatus.QUEUED ? gateway.countQueuedBefore(job.id()) + 1 : null;
        final Object result = job.status() == JobStatus.DONE && job.result() != null ? codec.read(job.result(), Object.class) : null;
        return new JobDTO(job.id(), job.kind(), job.subjectId(), job.status(), job.progressDone(), job.progressTotal(),
                queuePosition, result, job.errorMessage(), job.createdAt(), job.finishedAt());
    }
}
