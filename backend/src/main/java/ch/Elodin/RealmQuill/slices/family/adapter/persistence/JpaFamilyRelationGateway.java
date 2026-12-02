package ch.Elodin.RealmQuill.slices.family.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.family.entity.FamilyRelation;
import ch.Elodin.RealmQuill.slices.family.entity.RelationType;
import ch.Elodin.RealmQuill.slices.family.framework.persistence.FamilyRelationRepository;
import ch.Elodin.RealmQuill.slices.family.usecase.FamilyRelationGateway;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaFamilyRelationGateway extends JpaEntityGateway<FamilyRelation, Long> implements FamilyRelationGateway {

    private final FamilyRelationRepository repository;

    public JpaFamilyRelationGateway(FamilyRelationRepository repository) {
        super(repository, FamilyRelation.class);
        this.repository = repository;
    }

    @Override
    public List<FamilyRelation> findBySourceNpc(Npc sourceNpc) {
        return repository.findBySourceNpc(sourceNpc);
    }

    @Override
    public List<FamilyRelation> findBetween(Npc sourceNpc, Npc relatedNpc) {
        return repository.findBySourceNpcAndRelatedNpc(sourceNpc, relatedNpc);
    }

    @Override
    public boolean exists(Npc sourceNpc, Npc relatedNpc, RelationType relationType) {
        return repository.existsBySourceNpcAndRelatedNpcAndRelationType(sourceNpc, relatedNpc, relationType);
    }

    @Override
    public void deleteAll(List<FamilyRelation> relations) {
        repository.deleteAll(relations);
    }
}
