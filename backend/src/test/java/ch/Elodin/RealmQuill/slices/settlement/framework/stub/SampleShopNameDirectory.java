package ch.Elodin.RealmQuill.slices.settlement.framework.stub;

import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopNameDirectory;

import java.util.List;
import java.util.Map;

/**
 * Standalone only: some invented shop names per world, so the duplicate check has something to find.
 * Merge: replace with an adapter over shop -> location -> campaign (owner = current user).
 */
public class SampleShopNameDirectory implements ShopNameDirectory {

    private static final Map<Long, List<String>> NAMES_BY_WORLD = Map.of(
            1L, List.of("Zum Goldenen Krug", "Gerolds Schmiede", "Zum Tanzenden Eber"),
            2L, List.of("Zum Eisernen Ochsen", "Hildes Schneider"));

    @Override
    public List<String> shopNames(long worldId) {
        return NAMES_BY_WORLD.getOrDefault(worldId, List.of());
    }
}
