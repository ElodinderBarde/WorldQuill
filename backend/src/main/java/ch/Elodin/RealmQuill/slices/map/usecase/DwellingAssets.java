package ch.Elodin.RealmQuill.slices.map.usecase;

import java.util.Collection;
import java.util.Set;

/** Port: the stamps among the given asset ids that are dwellings (houses without building flag). */
public interface DwellingAssets {

    Set<Long> dwellingsAmong(Collection<Long> assetIds);
}
