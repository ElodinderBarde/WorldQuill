package ch.Elodin.RealmQuill.slices.shop.framework.persistence;

import ch.Elodin.RealmQuill.slices.shop.entity.ShopEmployee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ShopEmployeeRepository extends JpaRepository<ShopEmployee, Integer> {

    @Query("SELECT e FROM ShopEmployee e WHERE e.ownerId IS NULL OR e.ownerId = :ownerId")
    List<ShopEmployee> findVisibleTo(@Param("ownerId") long ownerId);

    // Native SQL: Hibernate does not filter it by the tenant, so the count sees the shop relations of all users.
    @Query(value = "SELECT COUNT(*) FROM shop_relations WHERE shop_employee_ID = :id", nativeQuery = true)
    long countAssignments(@Param("id") int id);

    // One statement: an NPC that gets the position after the check of the use case keeps the position alive.
    @Modifying
    @Query(value = """
            DELETE FROM shop_employee
            WHERE shop_employee_ID = :id
              AND NOT EXISTS (SELECT 1 FROM shop_relations r WHERE r.shop_employee_ID = :id)""", nativeQuery = true)
    int deleteUnassigned(@Param("id") int id);
}
