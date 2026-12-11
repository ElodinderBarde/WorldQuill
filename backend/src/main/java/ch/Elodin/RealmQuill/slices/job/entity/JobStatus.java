package ch.Elodin.RealmQuill.slices.job.entity;

/** Life of a background job: waits, runs, ends with a result or with an error. */
public enum JobStatus {
    QUEUED, RUNNING, DONE, FAILED;

    public boolean isActive() {
        return this == QUEUED || this == RUNNING;
    }
}
