package ch.Elodin.RealmQuill.slices.npc.framework.persistence;

import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NpcRepository extends JpaRepository<Npc, Integer>, JpaSpecificationExecutor<Npc> {

    @Query("SELECT n FROM Npc n WHERE n.shop_relations_ID.shop.shopId = :shopId AND n.shop_relations_ID.shopEmployeeRole IS NOT NULL")
    List<Npc> findEmployeesByShopId(@Param("shopId") Integer shopId);

    @Query("SELECT n FROM Npc n WHERE n.shop_relations_ID.shop.shopId = :shopId AND n.shop_relations_ID.shopCustomerRole IS NOT NULL")
    List<Npc> findCustomersByShopId(@Param("shopId") Integer shopId);

    @Query("SELECT n.firstname.id, n.lastname.id FROM Npc n WHERE n.firstname IS NOT NULL AND n.lastname IS NOT NULL")
    List<Object[]> findUsedNameIds();

    @Query("SELECT COUNT(n) FROM Npc n WHERE n.shop_relations_ID.id = :relationId")
    long countByShopRelationId(@Param("relationId") int relationId);

    @Query("SELECT n FROM Npc n WHERE n.clan.id = :clanId")
    List<Npc> findByClanId(@Param("clanId") int clanId);

    @Query("SELECT n FROM Npc n WHERE n.campaign.id = :campaignId")
    List<Npc> findByCampaignId(@Param("campaignId") int campaignId);

    @Query("SELECT DISTINCT n.clan_position FROM Npc n WHERE n.clan_position IS NOT NULL AND n.clan_position <> '' ORDER BY n.clan_position")
    List<String> findClanPositionNames();

    @Query("SELECT DISTINCT c.classname FROM Npc n JOIN n.npcClass c WHERE c.classname IS NOT NULL AND c.classname <> '' ORDER BY c.classname")
    List<String> findUsedClassNames();
}
