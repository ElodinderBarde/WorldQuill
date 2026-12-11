package ch.Elodin.RealmQuill.slices.job.usecase;

import java.util.function.Supplier;

/** Port: runs work as the owner of a job, so that the use cases see the same user as in his web requests. */
public interface JobIdentity {

    <T> T runAs(long userId, Supplier<T> work);
}
