package ch.Elodin.RealmQuill.slices.notes.usecase.model.request;

public record FolderMoveDTO(Long id,
                            Long parentId) {

    public FolderMoveDTO(Long id, Long parentId) {
        this.id = id;
        this.parentId = parentId;
    }

}

