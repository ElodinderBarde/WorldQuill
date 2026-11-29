package ch.Elodin.RealmQuill.slices.player.entity;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;

/**
 * Second note of a player character: the backstory. NoteOwner over the backstory columns, so the same note
 * writer serves both notes of the character.
 */
public final class PlayerBackstory implements NoteOwner {

    private final PlayerCharacter character;

    public PlayerBackstory(PlayerCharacter character) {
        this.character = character;
    }

    @Override
    public Long getNoteId() {
        return character.getBackstoryNoteId();
    }

    @Override
    public void setNoteId(Long noteId) {
        character.setBackstoryNoteId(noteId);
    }

    @Override
    public void setNoteText(String noteText) {
        // The character reads the backstory text from the database (formula); nothing to keep here.
    }

    @Override
    public String noteTitle() {
        return character.noteTitle() + " – Backstory";
    }
}
