package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.StaffPosition;

import java.util.List;

/** Port: generated NPCs that work in a shop. */
public interface ShopStaff {

    /** Positions to fill in one shop. */
    record StaffOrder(int shopId, List<StaffPosition> positions) {
    }

    /**
     * One generated NPC per position of every order, employed in its shop. All orders in one batch: the generator
     * reads its lists and the used names once. note: origin of the NPCs for their notes. Returns the count.
     */
    int hire(List<StaffOrder> orders, Long worldId, String note);
}
