package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.BuildingAssetDTO;

import java.util.Collection;
import java.util.Map;

/** Port: the stamps with a building flag among the given asset ids. */
public interface BuildingAssets {

    Map<Long, BuildingAssetDTO> buildingsAmong(Collection<Long> assetIds);
}
