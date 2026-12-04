package ch.Elodin.RealmQuill.slices.monster.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import ch.Elodin.RealmQuill.slices.monster.framework.persistence.MonsterRepository;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaMonsterGateway extends JpaEntityGateway<Monster, Integer> implements MonsterGateway {

    private final MonsterRepository repository;

    public JpaMonsterGateway(MonsterRepository repository) {
        super(repository, Monster.class);
        this.repository = repository;
    }

    @Override
    public List<Monster> findByChallengeRating(Double challengeRating) {
        return repository.findByChallengeRating(challengeRating);
    }

    @Override
    public List<Monster> findByKeywordContaining(String keyword) {
        return repository.findByKeywordContaining(keyword);
    }

    @Override
    public List<Monster> findByNameContainingIgnoreCase(String name) {
        return repository.findByMonsterNameContainingIgnoreCase(name);
    }

    @Override
    public List<Monster> findOfficial() {
        return repository.findBySrdKeyIsNotNull();
    }

    @Override
    public List<Monster> findLinkedToOfficial() {
        return repository.findByOfficialRefIdIsNotNull();
    }
}
