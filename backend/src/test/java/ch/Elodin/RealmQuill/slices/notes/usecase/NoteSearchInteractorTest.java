package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;

class NoteSearchInteractorTest {

    @Test
    void snippet_showsTextAroundTheMatch() {
        final String content = "x".repeat(200) + " der Drache [[Alrik]] wartet " + "y".repeat(200);

        final String snippet = NoteSearchInteractor.snippet(content, "[[alrik]]");

        assertTrue(snippet.startsWith("..."));
        assertTrue(snippet.endsWith("..."));
        assertTrue(snippet.contains("[[Alrik]]"));
    }

    @Test
    void snippet_matchOnlyInTitle_showsStartOfText() {
        assertEquals("Zeile eins Zeile zwei", NoteSearchInteractor.snippet("Zeile eins\nZeile zwei", "Titel"));
    }

    @Test
    void search_tooShortText_doesNotQuery() {
        final WorldNotesNoteGateway noteGateway = mock(WorldNotesNoteGateway.class);
        final CurrentUserGateway currentUserGateway = mock(CurrentUserGateway.class);
        final NoteSearchInteractor interactor = new NoteSearchInteractor(noteGateway, currentUserGateway);

        assertEquals(0, interactor.search(" a ").size());
        verifyNoInteractions(noteGateway, currentUserGateway);
    }
}
