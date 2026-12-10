package ch.Elodin.RealmQuill.slices.map.usecase;

import java.util.List;

/** Port: generated NPCs that work in a shop. */
public interface ShopStaff {

    /** One generated NPC per position, employed in the shop. note: origin of the NPC for its note. Returns the count. */
    int hire(int shopId, Long worldId, List<String> positions, String note);
}
