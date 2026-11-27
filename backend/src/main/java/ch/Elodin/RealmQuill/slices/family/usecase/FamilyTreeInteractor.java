package ch.Elodin.RealmQuill.slices.family.usecase;

import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import ch.Elodin.RealmQuill.slices.family.entity.FamilyRelation;
import ch.Elodin.RealmQuill.slices.family.entity.RelationType;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGateway;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Service
public class FamilyTreeInteractor {

    // Duplicates raise the probability of the role.
    private static final List<RelationType> WEIGHTED_ROLES = List.of(
            RelationType.PARTNER,
            RelationType.PARENT, RelationType.PARENT,
            RelationType.CHILD, RelationType.CHILD,
            RelationType.SIBLING,
            RelationType.GRANDPARENT,
            RelationType.PARENT_IN_LAW,
            RelationType.SIBLING_IN_LAW,
            RelationType.GRANDCHILD);
    private static final Set<RelationType> SINGULAR_ROLES = EnumSet.of(RelationType.PARTNER);
    private static final int ATTEMPTS_PER_MEMBER = 5;

    private final NpcGeneratorInteractor npcGenerator;
    private final NpcGateway npcGateway;
    private final FamilyRelationGateway relationGateway;
    private final RandomSelector randomSelector;

    public FamilyTreeInteractor(NpcGeneratorInteractor npcGenerator, NpcGateway npcGateway,
                                FamilyRelationGateway relationGateway, RandomSelector randomSelector) {
        this.npcGenerator = npcGenerator;
        this.npcGateway = npcGateway;
        this.relationGateway = relationGateway;
        this.randomSelector = randomSelector;
    }

    /** Generates relatives with the race and last name of the NPC and saves both directions. */
    @Transactional
    public List<FamilyRelation> generateFamilyFor(int sourceNpcId, int memberCount) {
        final Npc sourceNpc = npcGateway.getById(sourceNpcId);
        final Set<RelationType> usedSingularRoles = EnumSet.noneOf(RelationType.class);
        final List<FamilyRelation> result = new ArrayList<>();
        for (int attempt = 0; result.size() < memberCount && attempt < memberCount * ATTEMPTS_PER_MEMBER; ++attempt) {
            final RelationType role = randomSelector.pickOne(WEIGHTED_ROLES).orElseThrow();
            if (usedSingularRoles.contains(role)) {
                continue;
            }
            result.add(createRelative(sourceNpc, role));
            if (SINGULAR_ROLES.contains(role)) {
                usedSingularRoles.add(role);
            }
        }
        return result;
    }

    public List<FamilyRelation> getFamilyTree(int npcId) {
        return relationGateway.findBySourceNpc(npcGateway.getById(npcId));
    }

    public void deleteAllRelations(int npcId) {
        relationGateway.deleteAll(relationGateway.findBySourceNpc(npcGateway.getById(npcId)));
    }

    private FamilyRelation createRelative(Npc sourceNpc, RelationType role) {
        final Npc relative = npcGenerator.generateRandomNpc();
        relative.setRace(sourceNpc.getRace());
        relative.setLastname(sourceNpc.getLastname());
        final Npc savedRelative = npcGateway.save(relative);
        saveRelation(sourceNpc, savedRelative, role);
        saveRelation(savedRelative, sourceNpc, role.inverse());
        return relation(sourceNpc, savedRelative, role);
    }

    private void saveRelation(Npc source, Npc related, RelationType type) {
        if (!relationGateway.exists(source, related, type)) {
            relationGateway.save(relation(source, related, type));
        }
    }

    private FamilyRelation relation(Npc source, Npc related, RelationType type) {
        final FamilyRelation relation = new FamilyRelation();
        relation.setSourceNpc(source);
        relation.setRelatedNpc(related);
        relation.setRelationType(type);
        return relation;
    }
}
