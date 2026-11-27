package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.slices.quest.entity.QuestNpc;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class QuestNpcInteractor {

    private final QuestNpcGateway questNpcGateway;

    public QuestNpcInteractor(QuestNpcGateway questNpcGateway) {
        this.questNpcGateway = questNpcGateway;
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
}
