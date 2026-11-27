package ch.Elodin.RealmQuill.slices.family.framework.persistence;

import ch.Elodin.RealmQuill.slices.family.entity.FamilyRelation;
import ch.Elodin.RealmQuill.slices.family.entity.RelationType;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FamilyRelationRepository extends JpaRepository<FamilyRelation, Long> {
    List<FamilyRelation> findBySourceNpc(Npc sourceNpc);
    boolean existsBySourceNpcAndRelatedNpcAndRelationType(
            Npc sourceNpc, Npc relatedNpc, RelationType relationType);
}
