package ch.Elodin.RealmQuill.slices.family.framework.persistence;

import ch.Elodin.RealmQuill.slices.family.entity.FamilyRelation;
import ch.Elodin.RealmQuill.slices.family.entity.RelationType;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FamilyRelationRepository extends JpaRepository<FamilyRelation, Long> {
    // The web layer maps name and picture of the relative after the transaction; the fetch join loads them here.
    @Query("SELECT r FROM FamilyRelation r JOIN FETCH r.relatedNpc WHERE r.sourceNpc = :sourceNpc")
    List<FamilyRelation> findBySourceNpc(@Param("sourceNpc") Npc sourceNpc);
    List<FamilyRelation> findBySourceNpcAndRelatedNpc(Npc sourceNpc, Npc relatedNpc);
    boolean existsBySourceNpcAndRelatedNpcAndRelationType(
            Npc sourceNpc, Npc relatedNpc, RelationType relationType);
}
