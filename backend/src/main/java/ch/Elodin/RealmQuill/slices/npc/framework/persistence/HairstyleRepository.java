package ch.Elodin.RealmQuill.slices.npc.framework.persistence;

import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Hairstyle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface HairstyleRepository extends JpaRepository<Hairstyle, Integer> {
}
