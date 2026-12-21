package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldContents;

/** Rows of a world in the database (plain SQL, see the implementation). */
public interface WorldRemovalStore {

    /** Ids of everything that belongs to the world. */
    WorldContents contentsOf(int worldId);

    /**
     * Deletes the rows of the world and of its entries, the world row last. Data of the user outside the world stays:
     * entries of other worlds only lose their link into this world. Notes, images and map files stay for the caller.
     */
    void removeAll(WorldContents contents);
}
