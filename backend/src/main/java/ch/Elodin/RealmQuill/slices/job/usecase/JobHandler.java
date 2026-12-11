package ch.Elodin.RealmQuill.slices.job.usecase;

/**
 * Runs the jobs of one kind. The worker calls it in a worker thread, with the owner of the job as current user.
 * The handler opens its own transactions (UnitOfWork), in small pieces, and reports its progress between them.
 * It must be repeatable: after a stop of the backend the job starts again from the beginning.
 *
 * @param <P> payload of the job (JSON)
 */
public interface JobHandler<P> {

    String kind();

    Class<P> payloadType();

    /** Returns the result (JSON for the client). Exceptions with a message for the user end the job as failed. */
    Object run(P payload, JobProgress progress);
}
