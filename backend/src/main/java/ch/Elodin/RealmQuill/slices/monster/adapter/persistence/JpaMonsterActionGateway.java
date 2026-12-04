package ch.Elodin.RealmQuill.slices.monster.adapter.persistence;

import ch.Elodin.RealmQuill.slices.monster.entity.MonsterAction;
import ch.Elodin.RealmQuill.slices.monster.framework.persistence.MonsterActionRepository;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterActionGateway;

import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.List;

@Component
public class JpaMonsterActionGateway implements MonsterActionGateway {

    private final MonsterActionRepository repository;

    public JpaMonsterActionGateway(MonsterActionRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<MonsterAction> findByMonsterId(int monsterId) {
        // Order of the enum, not of the text in the column: TRAITS before ACTIONS.
        return repository.findByMonsterId(monsterId).stream()
                .sorted(Comparator.comparing(MonsterAction::getSection).thenComparingInt(MonsterAction::getPosition))
                .toList();
    }

    @Override
    public void deleteByMonsterId(int monsterId) {
        repository.deleteByMonsterId(monsterId);
    }

    @Override
    public void saveAll(List<MonsterAction> actions) {
        repository.saveAll(actions);
    }
}
