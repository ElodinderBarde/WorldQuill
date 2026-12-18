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
    public List<FactionRow> findFactions(int campaignId) {
        return entityManager.createQuery("""
                SELECT new %sFactionRow(f.id, f.name, f.noteId, g.name, f.kind, cc.id)
                FROM Faction f LEFT JOIN f.governmentType g LEFT JOIN f.coreClan cc
                WHERE f.campaign.id = :campaignId
                """.formatted(ROW), FactionRow.class)
                .setParameter("campaignId", campaignId)
                .getResultList();
    }

    @Override
    public List<LocationRow> findLocations(int campaignId) {
        return entityManager.createQuery("""
                SELECT new %sLocationRow(l.id, c.id, c.cityName, c.noteId, v.id, v.name, v.noteId,
                                         s.id, s.name, s.noteId, s.kind, f.id, b.id, b.name, b.noteId, p.id, s.siteType)
                FROM Location l LEFT JOIN l.city c LEFT JOIN l.village v LEFT JOIN l.site s LEFT JOIN l.faction f
                     LEFT JOIN l.battlemap b LEFT JOIN l.parentLocation p
                WHERE l.campaign.id = :campaignId
                  AND (c.id IS NOT NULL OR v.id IS NOT NULL OR s.id IS NOT NULL OR b.id IS NOT NULL)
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
                SELECT new %sClanRow(k.id, k.clan, k.noteId, l.id, f.id, k.historical)
                FROM Clan k LEFT JOIN k.campaign c LEFT JOIN k.location l LEFT JOIN l.campaign lc LEFT JOIN k.faction f
                WHERE c.id = :campaignId OR (c.id IS NULL AND lc.id = :campaignId)
                """.formatted(ROW), ClanRow.class)
                .setParameter("campaignId", campaignId)
                .getResultList();
    }

    @Override
    public List<QuestRow> findQuests(int campaignId) {
        return entityManager.createQuery("""
                SELECT new %sQuestRow(q.questID, q.QuestName, q.noteId, l.id, pq.questID, q.mainQuest)
                FROM Quest q LEFT JOIN q.campaign c LEFT JOIN q.questlocation l LEFT JOIN l.campaign lc
                     LEFT JOIN q.previousQuest pq
                WHERE c.id = :campaignId OR (c.id IS NULL AND lc.id = :campaignId)
                """.formatted(ROW), QuestRow.class)
                .setParameter("campaignId", campaignId)
                .getResultList();
    }

    @Override
    public List<FactionMemberRow> findFactionMembers(int campaignId) {
        return entityManager.createQuery("""
                SELECT new %sFactionMemberRow(f.id, n.npc_ID, m.role, m.title)
                FROM FactionMember m JOIN m.faction f JOIN m.npc n
                WHERE f.campaign.id = :campaignId
                """.formatted(ROW), FactionMemberRow.class)
                .setParameter("campaignId", campaignId)
                .getResultList();
    }

    @Override
    public List<PartyRow> findParties() {
        return entityManager.createQuery("""
                SELECT new %sPartyRow(p.id, p.name, p.noteId) FROM Party p
                """.formatted(ROW), PartyRow.class)
                .getResultList();
    }

    @Override
    public List<PlayerRow> findPlayers() {
        return entityManager.createQuery("""
                SELECT new %sPlayerRow(c.id, c.characterName, p.id, c.noteId, c.backstoryNoteId)
                FROM PlayerCharacter c LEFT JOIN c.party p
                """.formatted(ROW), PlayerRow.class)
                .getResultList();
    }

    @Override
    public List<NpcRow> findNpcs(int campaignId) {
        return entityManager.createQuery("""
                SELECT new %sNpcRow(n.npc_ID, fn.firstname, ln.lastname, n.noteId, k.id, s.shopId,
                                    n.clan_position, CASE WHEN n.symbol IS NULL THEN false ELSE true END, l.id)
                FROM Npc n LEFT JOIN n.firstname fn LEFT JOIN n.lastname ln LEFT JOIN n.clan k
                     LEFT JOIN n.shop_relations_ID r LEFT JOIN r.shop s LEFT JOIN n.location l
                WHERE n.campaign.id = :campaignId
                """.formatted(ROW), NpcRow.class)
                .setParameter("campaignId", campaignId)
                .getResultList();
    }
}
