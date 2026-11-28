package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;

/** Port: reads a character sheet PDF (form fields of the D&D Beyond export). */
public interface CharacterSheetPdfReader {

    /** Fails with IllegalArgumentException when the file is no readable character sheet. */
    ImportedCharacter read(byte[] pdf);
}
