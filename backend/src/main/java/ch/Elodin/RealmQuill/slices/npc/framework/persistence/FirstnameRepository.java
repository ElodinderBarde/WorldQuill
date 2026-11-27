package ch.Elodin.RealmQuill.slices.npc.framework.persistence;

import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Firstname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Gender;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface FirstnameRepository extends JpaRepository<Firstname, Integer> {
    Optional<Firstname> findByFirstnameAndRaceAndGender(String firstname, Race race, Gender gender);
    List<Firstname> findByRaceAndGender(Race race, Gender gender);
}
