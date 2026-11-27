package ch.Elodin.RealmQuill.slices.quest.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.quest.entity.QuestNpc;
import ch.Elodin.RealmQuill.slices.quest.framework.persistence.QuestNpcRepository;
import ch.Elodin.RealmQuill.slices.quest.usecase.QuestNpcGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaQuestNpcGateway extends JpaEntityGateway<QuestNpc, Integer> implements QuestNpcGateway {

    private final QuestNpcRepository repository;

    public JpaQuestNpcGateway(QuestNpcRepository repository) {
        super(repository, QuestNpc.class);
        this.repository = repository;
    }

    @Override
    public List<QuestNpc> findByQuestId(int questId) {
        return repository.findByQuest_QuestID(questId);
    }

    @Override
    public List<QuestNpc> findByNpcId(int npcId) {
        return repository.findByNpcId(npcId);
    }
}
