package ch.Elodin.RealmQuill.slices.notes.usecase.model.response;

import java.util.List;

/** factionId: the folder belongs to this faction of the World tree (only top folders); null otherwise. */
public record FolderTreeDTO(
        Long id,
        String name,
        List<FolderTreeDTO> children,
        List<NoteListDTO> notes,
        Integer factionId
) {
    public FolderTreeDTO(FolderReadDTO readDTO, List<FolderTreeDTO> children, List<NoteListDTO> notes) {
        this(readDTO.id(), readDTO.name(), children, notes, null);
    }
    public FolderTreeDTO(Long id, String name) {
        this(id, name, new java.util.ArrayList<>(), new java.util.ArrayList<>(), null);
    }
    public FolderTreeDTO(Long id, String name, Integer factionId) {
        this(id, name, new java.util.ArrayList<>(), new java.util.ArrayList<>(), factionId);
    }

}
