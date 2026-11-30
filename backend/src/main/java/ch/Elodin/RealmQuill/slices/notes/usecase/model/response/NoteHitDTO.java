package ch.Elodin.RealmQuill.slices.notes.usecase.model.response;

import ch.Elodin.RealmQuill.slices.notes.entity.NoteKind;

/** Search result or backlink: the note and a short part of its text. */
public record NoteHitDTO(Long id, String title, NoteKind kind, String snippet) {
}
