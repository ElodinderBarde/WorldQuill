package ch.Elodin.RealmQuill.slices.quest.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.quest.framework.persistence.QuestRepository;
import ch.Elodin.RealmQuill.slices.quest.usecase.QuestGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaQuestGateway extends JpaEntityGateway<Quest, Integer> implements QuestGateway {

    private final QuestRepository repository;

    public JpaQuestGateway(QuestRepository repository) {
        super(repository, Quest.class);
        this.repository = repository;
    }

    @Override
    public List<Quest> findActive() {
        return repository.findByActiveTrue();
    }
}
