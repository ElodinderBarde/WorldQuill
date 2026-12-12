package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.slices.shop.entity.ShopEmployee;

/** Port for the slices that give an NPC a position in a shop (NPC create, NPC page, shop page). */
public interface ShopPositionAccess {

    /**
     * The position, if the current user may give it to an NPC: a global position or an own one.
     *
     * @throws IllegalArgumentException the position does not exist (400)
     * @throws ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException own position of another user (403)
     */
    ShopEmployee requireAssignable(int positionId);
}
