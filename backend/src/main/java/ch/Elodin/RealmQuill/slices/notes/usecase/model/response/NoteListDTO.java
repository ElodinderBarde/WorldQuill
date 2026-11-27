package ch.Elodin.RealmQuill.slices.notes.usecase.model.response;


import java.time.Instant;

public record NoteListDTO(
        Long id,
        String title,
        Long folderId,
        Instant updatedAt,
        String content
) {}
