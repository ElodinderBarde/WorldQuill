package ch.Elodin.RealmQuill.slices.monster.usecase;

/** A page of a monster is beyond the end of its PDF (wrong page number or wrong file). Answer: 400 with the text. */
public class SourcePageMissingException extends IllegalArgumentException {

    public SourcePageMissingException(int page, int pageCount) {
        super("Seite " + page + " fehlt im PDF: Das PDF hat " + pageCount + " Seiten. Seitenzahl des Monsters oder Datei prüfen.");
    }
}
