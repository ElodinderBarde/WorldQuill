package ch.Elodin.RealmQuill.slices.npc.framework.persistence;

import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Dislikes;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DislikesRepository extends JpaRepository<Dislikes, Integer> {
}
