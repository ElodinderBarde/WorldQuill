package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.player.entity.ImportSource;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;

import java.util.List;
import java.util.Optional;

public interface PlayerCharacterGateway extends EntityGateway<PlayerCharacter, Long> {

    List<PlayerCharacter> findAllOrderedByName();

    Optional<PlayerCharacter> findBySourceUrl(String sourceUrl);

    /** A PDF import updates the character of the same name that came from a PDF. */
    Optional<PlayerCharacter> findByImportSourceAndCharacterName(ImportSource importSource, String characterName);
}
