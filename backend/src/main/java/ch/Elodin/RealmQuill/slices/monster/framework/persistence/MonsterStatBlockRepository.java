package ch.Elodin.RealmQuill.slices.monster.framework.persistence;

import ch.Elodin.RealmQuill.slices.monster.entity.MonsterStatBlock;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MonsterStatBlockRepository extends JpaRepository<MonsterStatBlock, Integer> {
}
