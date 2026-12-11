package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.slices.settlement.usecase.model.CatalogShopType;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.JobPositionDTO;

import java.util.List;
import java.util.Map;

/**
 * Port for the admin of the shop type catalog (tables shop_type, job_position, shop_type_job_position). The tables
 * have no owner: a change applies to all users. The use case checks the rules; the gateway only reads and writes.
 */
public interface ShopTypeAdminGateway {

    List<CatalogShopType> shopTypes();

    List<JobPositionDTO> jobPositions();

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

    /** Deletes the position and its links to the shop types. */
    void deleteJobPosition(long id);

    /** Adds the link; an existing link stays unchanged. */
    void linkPosition(long shopTypeId, long positionId);

    void unlinkPosition(long shopTypeId, long positionId);
}
