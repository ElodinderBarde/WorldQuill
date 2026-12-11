package ch.Elodin.RealmQuill.core.usecase.transaction;

import java.util.function.Supplier;

/**
 * Port: runs a piece of work in its own transaction. Long jobs split their work into such pieces, so that no lock
 * and no database connection is held for minutes.
 */
public interface UnitOfWork {

    <T> T inTransaction(Supplier<T> work);

    default void inTransaction(Runnable work) {
        inTransaction(() -> {
            work.run();
            return null;
        });
    }
}
