package ch.Elodin.RealmQuill.slices.npc.framework.persistence;

import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Likes;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LikesRepository extends JpaRepository<Likes, Integer> {
}
