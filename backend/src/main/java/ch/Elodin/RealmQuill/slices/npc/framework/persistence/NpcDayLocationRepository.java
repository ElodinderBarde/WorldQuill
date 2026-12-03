package ch.Elodin.RealmQuill.slices.npc.framework.persistence;

import ch.Elodin.RealmQuill.slices.npc.entity.NpcDayLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NpcDayLocationRepository extends JpaRepository<NpcDayLocation, Integer> {

    // Explicit query: the id field of Npc is called npc_ID, which a derived query name cannot express.
    @Query("SELECT d FROM NpcDayLocation d WHERE d.npc.npc_ID = :npcId")
    List<NpcDayLocation> findByNpc(@Param("npcId") int npcId);
}
