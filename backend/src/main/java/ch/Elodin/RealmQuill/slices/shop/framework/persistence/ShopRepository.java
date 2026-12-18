package ch.Elodin.RealmQuill.slices.shop.framework.persistence;

import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ShopRepository extends JpaRepository<Shop, Integer> {

    @Query("SELECT s FROM Shop s WHERE s.campaign.id = :campaignId")
    List<Shop> findByCampaignId(@Param("campaignId") int campaignId);

    @Query("SELECT s FROM Shop s WHERE s.location.id = :locationId")
    List<Shop> findByLocationId(@Param("locationId") int locationId);

    /**
     * One row per shop: shop id, employees, customers (NPCs), item entries and item quantity (stock above 0).
     * Correlated subqueries instead of joins: two joins (NPCs and items) would multiply the counts.
     */
    @Query("""
            SELECT s.shopId,
                (SELECT COUNT(n) FROM Npc n WHERE n.shop_relations_ID.shop.shopId = s.shopId
                    AND n.shop_relations_ID.shopEmployeeRole IS NOT NULL),
                (SELECT COUNT(n) FROM Npc n WHERE n.shop_relations_ID.shop.shopId = s.shopId
                    AND n.shop_relations_ID.shopCustomerRole IS NOT NULL),
                (SELECT COUNT(i) FROM ShopItem i WHERE i.shop.shopId = s.shopId AND i.quantity > 0),
                (SELECT COALESCE(SUM(i.quantity), 0) FROM ShopItem i WHERE i.shop.shopId = s.shopId AND i.quantity > 0)
            FROM Shop s""")
    List<Object[]> countStaffAndStock();

}
