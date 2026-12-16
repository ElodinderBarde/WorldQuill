package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopTypeOption;
import ch.Elodin.RealmQuill.slices.map.usecase.model.StaffPosition;

import java.util.List;
import java.util.Optional;
import java.util.Set;

/** Port: shops and shop types of RealmQuill. */
public interface PlaceShops {

    List<ShopTypeOption> shopTypes();

    /** Name of the shop, empty when the shop no longer exists. */
    Optional<String> name(int shopId);

    /** A generated name that is free in the world and not in reserved. */
    String newName(long shopTypeId, Long worldId, Set<String> reserved);

    /** Returns the id of the new shop. */
    int create(long placeId, Long worldId, long shopTypeId, String name);

    /** Puts items of the stock preset of the shop type into the shop; returns the number of pieces (0 without preset). */
    int stock(int shopId, String shopTypeName);

    /** True when at least one NPC works in the shop (an NPC with a position in this shop). */
    boolean hasStaff(int shopId);

    /** The global positions with these names, in the order of the names; a missing name is left out. */
    List<StaffPosition> globalPositions(List<String> names);
}
