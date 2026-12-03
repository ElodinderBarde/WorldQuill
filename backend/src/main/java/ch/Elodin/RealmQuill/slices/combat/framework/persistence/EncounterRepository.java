package ch.Elodin.RealmQuill.slices.combat.framework.persistence;

import ch.Elodin.RealmQuill.slices.combat.entity.Encounter;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EncounterRepository extends JpaRepository<Encounter, Integer> {

    List<Encounter> findAllByOrderByNameAsc();
}
