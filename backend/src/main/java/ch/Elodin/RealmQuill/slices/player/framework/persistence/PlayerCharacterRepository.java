package ch.Elodin.RealmQuill.slices.player.framework.persistence;

import ch.Elodin.RealmQuill.slices.player.entity.ImportSource;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlayerCharacterRepository extends JpaRepository<PlayerCharacter, Long> {

    // The overview shows the actions of every character: loaded in the same query. Type LOAD keeps the other
    // relations as mapped (eager); the default type FETCH would make race, class etc. lazy.
    @EntityGraph(attributePaths = "actions", type = EntityGraph.EntityGraphType.LOAD)
    List<PlayerCharacter> findAllByOrderByCharacterNameAscIdAsc();

    @EntityGraph(attributePaths = "actions", type = EntityGraph.EntityGraphType.LOAD)
    Optional<PlayerCharacter> findWithActionsById(Long id);

    Optional<PlayerCharacter> findBySourceUrl(String sourceUrl);

    Optional<PlayerCharacter> findFirstByImportSourceAndCharacterName(ImportSource importSource, String characterName);
}
