package ch.Elodin.RealmQuill.slices.notes.usecase.model.request;

public record FolderWriteDTO(
        String name,
        Long parentId,
        Long categoryId
) {
}
