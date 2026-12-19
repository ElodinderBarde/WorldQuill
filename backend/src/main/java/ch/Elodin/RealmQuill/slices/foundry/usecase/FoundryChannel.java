package ch.Elodin.RealmQuill.slices.foundry.usecase;

import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryCommand;

/** Port: open push connections to the module "RealmQuill Bridge" in Foundry (one per user). */
public interface FoundryChannel {

    boolean isOnline(long ownerId);

    /** Sends a command to the module; without a connection nothing happens (the caller checks isOnline first). */
    void send(long ownerId, FoundryCommand command);

    /** Ends the connection, e.g. after the user removed the coupling. */
    void close(long ownerId);
}
