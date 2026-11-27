package ch.Elodin.RealmQuill.slices.notes.adapter.mapper;

import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.FolderReadDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.NoteListDTO;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface WorldNotesFolderMapper {

    @Mapping(target = "parentId", source = "parentFolder.id")
    @Mapping(target = "categoryId", source = "category.id")
    FolderReadDTO toReadDTO(WorldNotesFolder entity);

    List<FolderReadDTO> toReadDTOs(List<WorldNotesFolder> entities);

    @Mapping(target = "folderId", source = "folder.id")
    NoteListDTO toListDTO(WorldNotesNote note);
}
