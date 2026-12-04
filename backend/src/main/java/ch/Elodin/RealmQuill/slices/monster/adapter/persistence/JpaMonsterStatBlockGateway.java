package ch.Elodin.RealmQuill.slices.monster.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.monster.entity.MonsterStatBlock;
import ch.Elodin.RealmQuill.slices.monster.framework.persistence.MonsterStatBlockRepository;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterStatBlockGateway;

import org.springframework.stereotype.Component;

@Component
public class JpaMonsterStatBlockGateway extends JpaEntityGateway<MonsterStatBlock, Integer>
        implements MonsterStatBlockGateway {

    public JpaMonsterStatBlockGateway(MonsterStatBlockRepository repository) {
        super(repository, MonsterStatBlock.class);
    }
}
