package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.FactionMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FactionMemberRepository extends JpaRepository<FactionMember, Integer> {

    List<FactionMember> findByFactionId(int factionId);

    // Explicit query: the id field of Npc is called npc_ID, which a derived query name cannot express.
    @Query("SELECT COUNT(m) > 0 FROM FactionMember m WHERE m.faction.id = :factionId AND m.npc.npc_ID = :npcId")
    boolean isMember(@Param("factionId") int factionId, @Param("npcId") int npcId);
}
