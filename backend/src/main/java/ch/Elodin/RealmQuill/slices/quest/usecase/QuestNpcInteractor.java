package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ConflictException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.quest.entity.QuestNpc;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** NPCs of a quest with their function in it. Quest and NPC must belong to the current user (tenant filter). */
@Service
public class QuestNpcInteractor {

    /** Length of the column quest_npc.function. */
    static final int MAX_FUNCTION_LENGTH = 100;

    private final QuestNpcGateway questNpcGateway;
    private final EntityGatewayCatalog gatewayCatalog;

    public QuestNpcInteractor(QuestNpcGateway questNpcGateway, EntityGatewayCatalog gatewayCatalog) {
        this.questNpcGateway = questNpcGateway;
        this.gatewayCatalog = gatewayCatalog;
    }

    public List<QuestNpc> getAll() {
        return questNpcGateway.findAll();
    }

    public List<QuestNpc> getByQuest(int questId) {
        return questNpcGateway.findByQuestId(questId);
    }

    public List<QuestNpc> getByNpc(int npcId) {
        return questNpcGateway.findByNpcId(npcId);
    }

    /** Adds the NPC to the quest. An NPC is in a quest at most once; function is optional (e.g. "Auftraggeber"). */
    @Transactional
    public QuestNpc add(int questId, int npcId, String function) {
        final String trimmedFunction = function == null || function.isBlank() ? null : function.trim();
        if (trimmedFunction != null && trimmedFunction.length() > MAX_FUNCTION_LENGTH) {
            throw new IllegalArgumentException("Die Funktion ist länger als " + MAX_FUNCTION_LENGTH + " Zeichen.");
        }
        final Quest quest = gatewayCatalog.<Quest, Integer>findById(Quest.class, questId)
                .orElseThrow(() -> new NotFoundException("Quest", questId));
        final Npc npc = gatewayCatalog.<Npc, Integer>findById(Npc.class, npcId)
                .orElseThrow(() -> new NotFoundException("NPC", npcId));
        final boolean alreadyIn = questNpcGateway.findByNpcId(npcId).stream()
                .anyMatch(link -> link.getQuest().getQuestID() == questId);
        if (alreadyIn) {
            throw new ConflictException("Der NPC gehört schon zu dieser Quest.");
        }
        final QuestNpc link = new QuestNpc();
        link.setQuest(quest);
        link.setNpc(npc);
        link.setFunction(trimmedFunction);
        return questNpcGateway.save(link);
    }

    /** Removes the NPC from the quest; quest and NPC stay. */
    @Transactional
    public void remove(int questNpcId) {
        questNpcGateway.delete(questNpcGateway.getById(questNpcId));
    }
}
