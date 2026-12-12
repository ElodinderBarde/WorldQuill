package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.slices.shop.entity.ShopEmployee;

import java.util.List;
import java.util.Optional;

/** Port: positions of shop employees (table shop_employee), global and own ones. */
public interface ShopPositionGateway {

    /** Global positions and the own positions of the user. */
    List<ShopEmployee> findVisibleTo(long ownerId);

    Optional<ShopEmployee> findById(int id);

    ShopEmployee save(ShopEmployee position);

    /** Shop relations (NPCs) of all users with this position. */
    long countAssignments(int id);

    /** @return false if an NPC got the position in the meantime: the position stays */
    boolean deleteUnassigned(int id);
}
