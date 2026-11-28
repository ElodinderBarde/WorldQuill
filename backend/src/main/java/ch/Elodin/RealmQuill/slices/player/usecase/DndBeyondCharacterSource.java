package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.slices.player.entity.DndBeyondLink;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;

/**
 * Port: loads a public character from D&D Beyond.
 * Fails with CharacterSourceUnavailableException when the site does not answer or the character is private.
 */
public interface DndBeyondCharacterSource {

    ImportedCharacter load(DndBeyondLink link);
}
