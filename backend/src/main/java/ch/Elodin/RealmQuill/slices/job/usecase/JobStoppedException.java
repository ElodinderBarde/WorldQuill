package ch.Elodin.RealmQuill.slices.job.usecase;

/** The backend stops: the running job ends between two of its transactions and waits for the next backend. */
public class JobStoppedException extends RuntimeException {

    public JobStoppedException() {
        super("Backend stoppt");
    }
}
