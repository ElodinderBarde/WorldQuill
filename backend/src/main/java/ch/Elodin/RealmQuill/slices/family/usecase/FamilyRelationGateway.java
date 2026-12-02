package ch.Elodin.RealmQuill.slices.family.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.family.entity.FamilyRelation;
import ch.Elodin.RealmQuill.slices.family.entity.RelationType;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;

import java.util.List;

public interface FamilyRelationGateway extends EntityGateway<FamilyRelation, Long> {

    List<FamilyRelation> findBySourceNpc(Npc sourceNpc);

    /** Relations from sourceNpc to relatedNpc (one direction). */
    List<FamilyRelation> findBetween(Npc sourceNpc, Npc relatedNpc);

    boolean exists(Npc sourceNpc, Npc relatedNpc, RelationType relationType);

    void deleteAll(List<FamilyRelation> relations);
}
