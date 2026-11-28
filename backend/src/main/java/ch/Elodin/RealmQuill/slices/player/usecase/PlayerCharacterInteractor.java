package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.slices.player.entity.Purse;

import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Overview of the player characters and hit point tracking by the DM. */
public class PlayerCharacterInteractor {

    static final int MAX_PLAYER_NAME_LENGTH = 100;

    private final PlayerCharacterGateway characterGateway;

    public PlayerCharacterInteractor(PlayerCharacterGateway characterGateway) {
        this.characterGateway = characterGateway;
    }

    public List<PlayerCharacter> getAll() {
        return characterGateway.findAllOrderedByName();
    }

    public PlayerCharacter getById(long id) {
        return characterGateway.getById(id);
    }

    /** Current hit points lie between 0 and the maximum; temporary hit points are not negative. */
    @Transactional
    public PlayerCharacter updateHitPoints(long id, int current, int temporary) {
        if (current < 0 || temporary < 0) {
            throw new IllegalArgumentException("Trefferpunkte duerfen nicht negativ sein.");
        }
        return characterGateway.modify(id, character -> {
            final Integer max = character.getMaxHitPoints();
            character.setCurrentHitPoints(max != null ? Math.min(current, max) : current);
            character.setTemporaryHitPoints(temporary);
        });
    }

    /** Name of the player, set by the DM; a new import of the sheet keeps it. Empty = name from the sheet again. */
    @Transactional
    public PlayerCharacter renamePlayer(long id, String playerName) {
        final String name = playerName == null ? "" : playerName.trim();
        if (name.length() > MAX_PLAYER_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Spielername hat hoechstens " + MAX_PLAYER_NAME_LENGTH + " Zeichen.");
        }
        return characterGateway.modify(id, character -> {
            character.setPlayerName(name.isEmpty() ? null : name);
            character.setPlayerNameCustom(!name.isEmpty());
        });
    }

    @Transactional
    public PlayerCharacter updatePurse(long id, Purse purse) {
        return characterGateway.modify(id, character -> character.setPurse(purse));
    }

    @Transactional
    public void delete(long id) {
        characterGateway.delete(characterGateway.getById(id));
    }
}
