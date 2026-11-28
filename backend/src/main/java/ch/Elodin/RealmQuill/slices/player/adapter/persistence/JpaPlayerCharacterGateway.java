package ch.Elodin.RealmQuill.slices.player.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.player.entity.ImportSource;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.player.framework.persistence.PlayerCharacterRepository;
import ch.Elodin.RealmQuill.slices.player.usecase.PlayerCharacterGateway;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaPlayerCharacterGateway extends JpaEntityGateway<PlayerCharacter, Long> implements PlayerCharacterGateway {

    private final PlayerCharacterRepository repository;

    public JpaPlayerCharacterGateway(PlayerCharacterRepository repository) {
        super(repository, PlayerCharacter.class);
        this.repository = repository;
    }

    @Override
    public Optional<PlayerCharacter> findById(Long id) {
        return repository.findWithActionsById(id);
    }

    @Override
    public List<PlayerCharacter> findAllOrderedByName() {
        return repository.findAllByOrderByCharacterNameAscIdAsc();
    }

    @Override
    public Optional<PlayerCharacter> findBySourceUrl(String sourceUrl) {
        return repository.findBySourceUrl(sourceUrl);
    }

    @Override
    public Optional<PlayerCharacter> findByImportSourceAndCharacterName(ImportSource importSource, String characterName) {
        return repository.findFirstByImportSourceAndCharacterName(importSource, characterName);
    }
}
