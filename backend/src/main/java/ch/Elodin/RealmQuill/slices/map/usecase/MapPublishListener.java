package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationOptions;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublishOutcome;

/**
 * Called in the publish transaction after a map went live: starts what the user chose (markers, shops, NPCs).
 * In production a background job does the work (see QueuedMapPublication); an exception keeps the map a draft.
 */
public interface MapPublishListener {

    PublishOutcome published(DrawnMap liveMap, PublicationOptions options);
}
