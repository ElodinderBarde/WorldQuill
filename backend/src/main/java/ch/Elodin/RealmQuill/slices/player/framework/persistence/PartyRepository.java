package ch.Elodin.RealmQuill.slices.player.framework.persistence;

import ch.Elodin.RealmQuill.slices.player.entity.Party;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PartyRepository extends JpaRepository<Party, Long> {

    List<Party> findAllByOrderByNameAscIdAsc();
}
