package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.Battlemap;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BattlemapRepository extends JpaRepository<Battlemap, Integer> {
}
