package ch.Elodin.RealmQuill.slices.notes.usecase.model.request;

/** factionId: new top folder of a faction (World tree); then parentId stays empty. */
public record FolderWriteDTO(
        String name,
        Long parentId,
        Long categoryId,
        Integer factionId
) {
    public FolderWriteDTO(String name, Long parentId, Long categoryId) {
        this(name, parentId, categoryId, null);
    }
}
