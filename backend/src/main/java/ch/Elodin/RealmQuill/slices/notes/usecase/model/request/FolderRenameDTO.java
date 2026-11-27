package ch.Elodin.RealmQuill.slices.notes.usecase.model.request;

public record FolderRenameDTO(
     String name
    )


{

    public FolderRenameDTO( String name) {
    this.name = name;
}
}

