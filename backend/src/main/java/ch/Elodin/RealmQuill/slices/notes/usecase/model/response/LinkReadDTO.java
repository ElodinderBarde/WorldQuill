package ch.Elodin.RealmQuill.slices.notes.usecase.model.response;

public record LinkReadDTO(
        Long id,
        Long noteId,
        Long targetNoteId,
        String linkUrl,
        String linkText
) {}
