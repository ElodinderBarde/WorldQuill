package ch.Elodin.RealmQuill.slices.monster.framework.persistence;

import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface MonsterRepository extends JpaRepository<Monster, Integer> {
    List<Monster> findByChallengeRating(Double cr);
    List<Monster> findByKeywordContaining(String keyword);
    List<Monster> findByMonsterNameContainingIgnoreCase(String name);
    List<Monster> findBySrdKeyIsNotNull();
    List<Monster> findByOfficialRefIdIsNotNull();
}