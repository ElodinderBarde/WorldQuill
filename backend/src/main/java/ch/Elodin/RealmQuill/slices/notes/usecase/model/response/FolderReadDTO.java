package ch.Elodin.RealmQuill.slices.notes.usecase.model.response;

public record FolderReadDTO(
        Long id,
        String name,
        Long parentId,
        Long categoryId
) {
}
