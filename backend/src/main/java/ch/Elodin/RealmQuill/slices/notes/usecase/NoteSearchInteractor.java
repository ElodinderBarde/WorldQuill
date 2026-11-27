package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.NoteHitDTO;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

/** Search over all notes of the user (free notes and notes of entities) and backlinks of a note. */
@Service
@Transactional(readOnly = true)
public class NoteSearchInteractor {

    static final int MAX_RESULTS = 50;
    static final int MIN_SEARCH_LENGTH = 2;
    static final int SNIPPET_LENGTH = 120;
    private static final int SNIPPET_LEAD = 40;

    private final WorldNotesNoteGateway noteGateway;
    private final CurrentUserGateway currentUserGateway;

    public NoteSearchInteractor(WorldNotesNoteGateway noteGateway, CurrentUserGateway currentUserGateway) {
        this.noteGateway = noteGateway;
        this.currentUserGateway = currentUserGateway;
    }

    /** Empty for search texts shorter than MIN_SEARCH_LENGTH, so one letter does not load half the notes. */
    public List<NoteHitDTO> search(String text) {
        if (text == null || text.trim().length() < MIN_SEARCH_LENGTH) {
            return List.of();
        }
        final String trimmed = text.trim();
        final AppUser user = currentUserGateway.currentUser();
        return noteGateway.search(user.getId(), trimmed, MAX_RESULTS).stream()
                .map(note -> toHit(note, trimmed))
                .toList();
    }

    public List<NoteHitDTO> backlinks(Long noteId) {
        final AppUser user = currentUserGateway.currentUser();
        final WorldNotesNote note = noteGateway.findByIdAndUser(noteId, user)
                .orElseThrow(() -> new NotFoundException(
                        noteGateway.entityName(), noteId));
        return noteGateway.findBacklinks(user.getId(), noteId, note.getTitle()).stream()
                .map(link -> toHit(link, "[[" + note.getTitle() + "]]"))
                .toList();
    }

    private NoteHitDTO toHit(WorldNotesNote note, String match) {
        return new NoteHitDTO(note.getId(), note.getTitle(), note.getKind(), snippet(note.getContent(), match));
    }

    /** Part of the text around the first match; the start of the text when the match is only in the title. */
    static String snippet(String content, String match) {
        if (content == null || content.isEmpty()) {
            return "";
        }
        final int position = content.toLowerCase(Locale.ROOT).indexOf(match.toLowerCase(Locale.ROOT));
        final int start = Math.max(0, position - SNIPPET_LEAD);
        final int end = Math.min(content.length(), start + SNIPPET_LENGTH);
        final String part = content.substring(start, end).replace('\n', ' ');
        return (start > 0 ? "..." : "") + part + (end < content.length() ? "..." : "");
    }
}
