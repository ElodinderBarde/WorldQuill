package ch.Elodin.RealmQuill.slices.generator.usecase;

import ch.Elodin.RealmQuill.slices.family.entity.RelationType;
import ch.Elodin.RealmQuill.slices.family.usecase.FamilyTreeInteractor;
import ch.Elodin.RealmQuill.slices.generator.usecase.model.request.GeneratedNpcSaveRequest;
import ch.Elodin.RealmQuill.slices.generator.usecase.model.request.RelativeDraftDTO;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;

/**
 * Saves a confirmed generator result: the NPC, its relatives and both directions of every relation.
 * One transaction: when one relative fails, nothing is saved.
 */
@Service
public class GeneratedNpcSaveInteractor {

    private final NpcWriteInteractor npcWriteInteractor;
    private final FamilyTreeInteractor familyTreeInteractor;

    public GeneratedNpcSaveInteractor(NpcWriteInteractor npcWriteInteractor, FamilyTreeInteractor familyTreeInteractor) {
        this.npcWriteInteractor = npcWriteInteractor;
        this.familyTreeInteractor = familyTreeInteractor;
    }

    @Transactional
    public Npc save(GeneratedNpcSaveRequest request) {
        if (request.npc() == null) {
            throw new IllegalArgumentException("Kein NPC zum Speichern.");
        }
        final Npc sourceNpc = npcWriteInteractor.createNpc(request.npc());
        sourceNpc.setFromGenerator(true);
        request.family().forEach(relative -> saveRelative(sourceNpc, relative));
        return sourceNpc;
    }

    private void saveRelative(Npc sourceNpc, RelativeDraftDTO draft) {
        final RelationType role = relationType(draft.relationType());
        final Npc relative = npcWriteInteractor.createNpc(draft.npc());
        relative.setFromGenerator(true);
        familyTreeInteractor.link(sourceNpc, relative, role);
    }

    private RelationType relationType(String name) {
        return Arrays.stream(RelationType.values())
                .filter(type -> type.name().equals(name))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unbekannte Beziehung: " + name));
    }
}
