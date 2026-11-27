package ch.Elodin.RealmQuill.slices.npc.framework.persistence;

import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface NpcClassRepository extends JpaRepository<NpcClass, Integer> {
    Optional<NpcClass> findByClassname(String classname);
}
