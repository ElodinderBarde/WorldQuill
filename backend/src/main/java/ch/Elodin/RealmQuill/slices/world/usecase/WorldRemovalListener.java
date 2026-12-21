package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldContents;

/**
 * Other slices remove their data of a deleted world here (images, maps of the Map Maker, files). The rows of the world
 * are already gone; the contents name what belonged to it.
 */
public interface WorldRemovalListener {

    void worldRemoved(WorldContents contents);
}
