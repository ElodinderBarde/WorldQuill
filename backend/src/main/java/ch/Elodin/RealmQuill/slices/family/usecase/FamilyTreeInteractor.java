package ch.Elodin.RealmQuill.slices.family.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import ch.Elodin.RealmQuill.slices.family.entity.FamilyRelation;
import ch.Elodin.RealmQuill.slices.family.entity.RelationType;
import ch.Elodin.RealmQuill.slices.family.usecase.RelativeAgeRule.AgeRange;
import ch.Elodin.RealmQuill.slices.family.usecase.model.GeneratedRelative;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Lastname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.RaceAges;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGateway;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGateway.NameKey;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.StatsGateway;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.ClassGeneration;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.IntStream;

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

    /** Values that every relative takes over from the source NPC. */
    private record FamilySource(Race race, Lastname lastname, int age) {
    }

    private record PlannedRelative(RelationType role, AgeRange ageRange) {
    }

    private final NpcGeneratorInteractor npcGenerator;
    private final NpcGateway npcGateway;
    private final StatsGateway statsGateway;
    private final FamilyRelationGateway relationGateway;
    private final EntityGatewayCatalog catalog;
    private final RandomSelector randomSelector;
    private final RelativeAgeRule ageRule;

    public FamilyTreeInteractor(NpcGeneratorInteractor npcGenerator, NpcGateway npcGateway, StatsGateway statsGateway,
                                FamilyRelationGateway relationGateway, EntityGatewayCatalog catalog,
                                RandomSelector randomSelector, RelativeAgeRule ageRule) {
        this.npcGenerator = npcGenerator;
        this.npcGateway = npcGateway;
        this.statsGateway = statsGateway;
        this.relationGateway = relationGateway;
        this.catalog = catalog;
        this.randomSelector = randomSelector;
        this.ageRule = ageRule;
    }

    /** Relatives of a generated, not yet saved NPC. Nothing is saved. */
    public List<GeneratedRelative> previewFamily(NpcWriteDTO sourceDraft, int memberCount, ClassGeneration classGeneration) {
        final FamilySource source = sourceOf(sourceDraft);
        return generateRelatives(source, planRelatives(source, memberCount), reservedNamesOf(sourceDraft), classGeneration);
    }

    /**
     * Relatives in the given roles (household of a published map), with the race and last name of the source NPC.
     * A role without a possible age (child of a young NPC) is left out. Nothing is saved.
     */
    public List<GeneratedRelative> previewRelatives(NpcWriteDTO sourceDraft, List<RelationType> roles, ClassGeneration classGeneration) {
        final FamilySource source = sourceOf(sourceDraft);
        final RaceAges ages = RaceAges.of(source.race());
        final List<PlannedRelative> plan = roles.stream()
                .flatMap(role -> ageRule.rangeFor(role, source.age(), ages).map(range -> new PlannedRelative(role, range)).stream())
                .toList();
        return generateRelatives(source, plan, reservedNamesOf(sourceDraft), classGeneration);
    }

    private FamilySource sourceOf(NpcWriteDTO sourceDraft) {
        final Race race = catalog.<Race, Integer>findById(Race.class, sourceDraft.getRaceId())
                .orElseThrow(() -> new IllegalArgumentException("Volk nicht gefunden: " + sourceDraft.getRaceId()));
        final Lastname lastname = sourceDraft.getLastnameId() == null ? null
                : catalog.<Lastname, Integer>findById(Lastname.class, sourceDraft.getLastnameId()).orElse(null);
        return new FamilySource(race, lastname, ageOrAdult(sourceDraft.getNpc_age(), race));
    }

    // The source NPC may not be saved yet: its name must be kept free for it.
    private static Set<NameKey> reservedNamesOf(NpcWriteDTO sourceDraft) {
        return sourceDraft.getFirstnameId() != null && sourceDraft.getLastnameId() != null
                ? Set.of(new NameKey(sourceDraft.getFirstnameId(), sourceDraft.getLastnameId()))
                : Set.of();
    }

    /** Generates relatives with the race and last name of a saved NPC and saves both directions. */
    @Transactional
    public List<FamilyRelation> generateFamilyFor(int sourceNpcId, int memberCount) {
        final Npc sourceNpc = npcGateway.getById(sourceNpcId);
        final FamilySource source = new FamilySource(sourceNpc.getRace(), sourceNpc.getLastname(),
                ageOrAdult(sourceNpc.getNpc_age(), sourceNpc.getRace()));
        // Family of a saved NPC (NPC page): the relatives keep the random class of the time before the option.
        return generateRelatives(source, planRelatives(source, memberCount), Set.of(), ClassGeneration.RANDOM).stream()
                .map(relative -> link(sourceNpc, saveProfile(inWorldOf(sourceNpc, relative.relative())), relative.role()))
                .toList();
    }

    /** A relative of a saved NPC lives in its world and place; without them the NPC list shows it without world. */
    private static NpcProfile inWorldOf(Npc sourceNpc, NpcProfile relative) {
        relative.npc().setCampaign(sourceNpc.getCampaign());
        relative.npc().setLocation(sourceNpc.getLocation());
        return relative;
    }

    /**
     * Saves the relation in both directions: the relative has the role for the source NPC,
     * and the source NPC has the inverse role for the relative.
     */
    @Transactional
    public FamilyRelation link(Npc sourceNpc, Npc relative, RelationType role) {
        saveRelation(sourceNpc, relative, role);
        saveRelation(relative, sourceNpc, role.inverse());
        return relation(sourceNpc, relative, role);
    }

    /**
     * Adds a relation between two saved NPCs (entered by the user): the relative has the role for the NPC.
     * A pair has one relation: an older relation of the pair is replaced, so the user can correct a role.
     */
    @Transactional
    public FamilyRelation addRelative(int npcId, int relativeId, RelationType role) {
        if (npcId == relativeId) {
            throw new IllegalArgumentException("Ein NPC kann nicht mit sich selbst verwandt sein.");
        }
        if (role == null) {
            throw new IllegalArgumentException("Die Verwandtschaft fehlt.");
        }
        final Npc npc = npcGateway.getById(npcId);
        final Npc relative = npcGateway.getById(relativeId);
        deleteRelationsBetween(npc, relative);
        return link(npc, relative, role);
    }

    /** Removes the relation between two NPCs in both directions. */
    @Transactional
    public void removeRelative(int npcId, int relativeId) {
        deleteRelationsBetween(npcGateway.getById(npcId), npcGateway.getById(relativeId));
    }

    public List<FamilyRelation> getFamilyTree(int npcId) {
        return relationGateway.findBySourceNpc(npcGateway.getById(npcId));
    }

    public void deleteAllRelations(int npcId) {
        relationGateway.deleteAll(relationGateway.findBySourceNpc(npcGateway.getById(npcId)));
    }

    private List<GeneratedRelative> generateRelatives(FamilySource source, List<PlannedRelative> plan, Set<NameKey> reservedNames,
                                                      ClassGeneration classGeneration) {
        final List<Optional<NpcProfile>> relatives = npcGenerator.generateRelatives(plan.stream()
                .map(planned -> fixedValuesOfRelative(source, planned.ageRange()))
                .toList(), source.lastname() == null ? null : source.lastname().getId(), reservedNames, classGeneration);
        // Relatives without a free name are left out; the others still form the family.
        return IntStream.range(0, plan.size())
                .filter(index -> relatives.get(index).isPresent())
                .mapToObj(index -> new GeneratedRelative(plan.get(index).role(), relatives.get(index).orElseThrow()))
                .toList();
    }

    /** Random roles; a role without a possible age (child of a young NPC) and a second partner are skipped. */
    private List<PlannedRelative> planRelatives(FamilySource source, int memberCount) {
        final RaceAges ages = RaceAges.of(source.race());
        final Set<RelationType> usedSingularRoles = EnumSet.noneOf(RelationType.class);
        final List<PlannedRelative> plan = new ArrayList<>();
        for (int attempt = 0; plan.size() < memberCount && attempt < memberCount * ATTEMPTS_PER_MEMBER; ++attempt) {
            final RelationType role = randomSelector.pickOne(WEIGHTED_ROLES).orElseThrow();
            final Optional<AgeRange> ageRange = ageRule.rangeFor(role, source.age(), ages);
            if (usedSingularRoles.contains(role) || ageRange.isEmpty()) {
                continue;
            }
            plan.add(new PlannedRelative(role, ageRange.get()));
            if (SINGULAR_ROLES.contains(role)) {
                usedSingularRoles.add(role);
            }
        }
        return plan;
    }

    private NpcWriteDTO fixedValuesOfRelative(FamilySource source, AgeRange ageRange) {
        final NpcWriteDTO fixed = new NpcWriteDTO();
        fixed.setRaceId(source.race().getId());
        // The family last name is preferred by generateRelatives, not fixed: no limit for the family size.
        fixed.setNpc_age(randomSelector.between(ageRange.min(), ageRange.max()));
        return fixed;
    }

    private int ageOrAdult(Integer age, Race race) {
        return age != null ? age : RaceAges.of(race).adultAge();
    }

    private Npc saveProfile(NpcProfile profile) {
        final Npc saved = npcGateway.save(profile.npc());
        if (profile.stats() != null) {
            profile.stats().setNpc(saved);
            statsGateway.save(profile.stats());
        }
        return saved;
    }

    private void deleteRelationsBetween(Npc npc, Npc relative) {
        relationGateway.deleteAll(relationGateway.findBetween(npc, relative));
        relationGateway.deleteAll(relationGateway.findBetween(relative, npc));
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
