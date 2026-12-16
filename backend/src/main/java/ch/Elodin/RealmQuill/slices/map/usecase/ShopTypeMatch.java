package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.shop.entity.ShopTypeKey;
import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopTypeOption;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * Shop type of a building flag. The flags are keys of the shop type names ("Einkauf (Diverses)" -> einkauf_diverses);
 * a flag may also be the start of a longer name (kraeuter -> "Kräuterladen"). Flags without shop type (church,
 * cemetery) get no shop.
 */
public final class ShopTypeMatch {

    private ShopTypeMatch() {
    }

    public static Optional<ShopTypeOption> forFlag(String flag, List<ShopTypeOption> types) {
        if (flag == null || flag.isBlank()) {
            return Optional.empty();
        }
        final Optional<ShopTypeOption> exact = types.stream().filter(type -> key(type.name()).equals(flag)).findFirst();
        if (exact.isPresent()) {
            return exact;
        }
        return types.stream()
                .filter(type -> !key(type.name()).isEmpty() && (key(type.name()).startsWith(flag) || flag.startsWith(key(type.name()))))
                .min(Comparator.comparingInt(type -> type.name().length()));
    }

    /** Key of a name: lower case, umlauts as ae/oe/ue, every other sign as one underscore. */
    static String key(String name) {
        return ShopTypeKey.of(name);
    }
}
