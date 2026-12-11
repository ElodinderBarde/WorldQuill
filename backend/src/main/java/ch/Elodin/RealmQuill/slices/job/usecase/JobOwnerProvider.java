package ch.Elodin.RealmQuill.slices.job.usecase;

/** Port: id of the user of the current request. */
@FunctionalInterface
public interface JobOwnerProvider {

    long currentUserId();
}
