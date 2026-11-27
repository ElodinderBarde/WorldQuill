package ch.Elodin.RealmQuill.slices.notes.adapter.mapper;

import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesLink;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.NoteMoveDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.NoteRenameDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.NoteListDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.NoteReadDTO;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface WorldNotesNoteMapper {

    @Mapping(target = "folderId", source = "folder.id")
    @Mapping(target = "categoryId", source = "category.id")
    @Mapping(target = "linkIds", expression = "java(mapLinks(entity.getLinks()))")
    NoteReadDTO toReadDTO(WorldNotesNote entity);

    /** Short form for the title search: without folder, category and links (former behaviour). */
    @Mapping(target = "folderId", ignore = true)
    @Mapping(target = "categoryId", ignore = true)
    @Mapping(target = "linkIds", ignore = true)
    NoteReadDTO toTitleSearchDTO(WorldNotesNote note);

    @Mapping(target = "folderId", source = "folder.id")
    NoteListDTO toListDTO(WorldNotesNote entity);

    List<NoteListDTO> toListDTOs(List<WorldNotesNote> entities);

    @Mapping(target = "id", source = "id")
    @Mapping(target = "folderId", source = "id")
    NoteMoveDTO toNoteMoveDTO(WorldNotesFolder folder);

    NoteRenameDTO toNoteRenameDTO(WorldNotesNote note);

    default List<Long> mapLinks(List<WorldNotesLink> links) {
        return links == null ? List.of() : links.stream().map(WorldNotesLink::getId).toList();
    }
}
