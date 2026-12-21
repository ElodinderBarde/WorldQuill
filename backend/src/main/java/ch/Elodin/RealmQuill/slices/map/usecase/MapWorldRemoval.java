package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.world.usecase.WorldRemovalListener;
import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldContents;
import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldPart;

/** The maps of a deleted world go with it: maps of the world and of its places, drafts and interiors included. */
public class MapWorldRemoval implements WorldRemovalListener {

    private final DrawnMapInteractor maps;

    public MapWorldRemoval(DrawnMapInteractor maps) {
        this.maps = maps;
    }

    @Override
    public void worldRemoved(WorldContents contents) {
        maps.deleteAllOfWorld(contents.worldId(), contents.ids(WorldPart.PLACE).stream().map(Integer::longValue).toList());
    }
}
