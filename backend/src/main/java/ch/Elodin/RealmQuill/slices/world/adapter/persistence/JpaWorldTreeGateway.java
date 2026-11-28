package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * JPQL projections for the World tree. An entity belongs to the campaign directly or through its location,
 * because older rows often have only one of both.
 */
@Component
public class JpaWorldTreeGateway implements WorldTreeGateway {

    private static final String ROW = "ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway$";

    private final EntityManager entityManager;

    public JpaWorldTreeGateway(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Override
    public List<LocationRow> findLocations(int campaignId) {
        return entityManager.createQuery("""
                SELECT new %sLocationRow(l.id, c.id, c.cityName, c.noteId, v.id, v.name, v.noteId)
                FROM Location l LEFT JOIN l.city c LEFT JOIN l.village v
                WHERE l.campaign.id = :campaignId AND (c.id IS NOT NULL OR v.id IS NOT NULL)
                """.formatted(ROW), LocationRow.class)
                .setParameter("campaignId", campaignId)
                .getResultList();
    }

    @Override
    public List<ShopRow> findShops(int campaignId) {
        return entityManager.createQuery("""
                SELECT new %sShopRow(s.shopId, s.name, s.noteId, l.id, t.name)
                FROM Shop s LEFT JOIN s.campaign c LEFT JOIN s.location l LEFT JOIN l.campaign lc LEFT JOIN s.shopType t
                WHERE c.id = :campaignId OR (c.id IS NULL AND lc.id = :campaignId)
                """.formatted(ROW), ShopRow.class)
                .setParameter("campaignId", campaignId)
                .getResultList();
    }

    @Override
    public List<ClanRow> findClans(int campaignId) {
        return entityManager.createQuery("""
                SELECT new %sClanRow(k.id, k.clan, k.noteId, l.id)
                FROM Clan k LEFT JOIN k.campaign c LEFT JOIN k.location l LEFT JOIN l.campaign lc
                WHERE c.id = :campaignId OR (c.id IS NULL AND lc.id = :campaignId)
                """.formatted(ROW), ClanRow.class)
                .setParameter("campaignId", campaignId)
                .getResultList();
    }

    @Override
    public List<QuestRow> findQuests(int campaignId) {
        return entityManager.createQuery("""
                SELECT new %sQuestRow(q.questID, q.QuestName, q.noteId, l.id, pq.questID)
                FROM Quest q LEFT JOIN q.campaign c LEFT JOIN q.questlocation l LEFT JOIN l.campaign lc
                     LEFT JOIN q.previousQuest pq
                WHERE c.id = :campaignId OR (c.id IS NULL AND lc.id = :campaignId)
                """.formatted(ROW), QuestRow.class)
                .setParameter("campaignId", campaignId)
                .getResultList();
    }

    @Override
    public List<NpcRow> findNpcs(int campaignId) {
        return entityManager.createQuery("""
                SELECT new %sNpcRow(n.npc_ID, fn.firstname, ln.lastname, n.noteId, k.id, s.shopId)
                FROM Npc n LEFT JOIN n.firstname fn LEFT JOIN n.lastname ln LEFT JOIN n.clan k
                     LEFT JOIN n.shop_relations_ID r LEFT JOIN r.shop s
                WHERE n.campaign.id = :campaignId
                """.formatted(ROW), NpcRow.class)
                .setParameter("campaignId", campaignId)
                .getResultList();
    }
}
