package ch.Elodin.RealmQuill.slices.job.usecase;

/** Progress of a running job, shown to the user ("12 von 40"). */
public interface JobProgress {

    /**
     * Stores the progress and the heartbeat. Call it between the transactions of the job.
     * @throws JobStoppedException when the backend stops: the job ends here and goes back to the queue
     */
    void report(int done, int total);
}
