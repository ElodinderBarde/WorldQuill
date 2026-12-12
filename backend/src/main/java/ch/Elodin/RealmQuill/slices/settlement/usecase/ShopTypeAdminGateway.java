package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.slices.settlement.usecase.model.CatalogShopType;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.JobPositionDTO;

import java.util.List;
import java.util.Map;

/**
 * Port for the admin of the shop type catalog (tables shop_type, shop_type_position and the global rows of
 * shop_employee, owner_id NULL). These rows have no owner: a change applies to all users. The own positions of the
 * users (owner_id set) stay out. The use case checks the rules; the gateway only reads and writes.
 */
public interface ShopTypeAdminGateway {

    List<CatalogShopType> shopTypes();

    /** The global positions. */
    List<JobPositionDTO> jobPositions();

    /** NPCs (shop relations) of all users with this position. */
    long assignmentCount(long positionId);

    /** Shops of all users per shop type id; a type without shops is missing. */
    Map<Long, Integer> shopCountByType();

    /** Settlement rules of all users that name the shop type (requirement or ban); a type without rules is missing. */
    Map<Long, Integer> ruleCountByType();

    void createShopType(String name);

    void renameShopType(long id, String name);

    /** @return false if a shop got the type in the meantime: the type stays */
    boolean deleteUnusedShopType(long id);

    void createJobPosition(String name);

    void renameJobPosition(long id, String name);

    /**
     * Deletes the position and its links to the shop types.
     *
     * @return false if an NPC got the position in the meantime: the position stays
     */
    boolean deleteUnassignedJobPosition(long id);

    /** Adds the link; an existing link stays unchanged. */
    void linkPosition(long shopTypeId, long positionId);

    void unlinkPosition(long shopTypeId, long positionId);
}
