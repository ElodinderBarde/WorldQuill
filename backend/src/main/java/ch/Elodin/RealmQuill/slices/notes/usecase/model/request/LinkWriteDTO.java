package ch.Elodin.RealmQuill.slices.notes.usecase.model.request;

public record LinkWriteDTO(
        String url,
        String text,
        Long targetNoteId
) {}
