package ch.Elodin.RealmQuill.slices.notes.adapter.mapper;

import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesLink;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.LinkReadDTO;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface WorldNotesLinkMapper {

    @Mapping(target = "noteId", source = "note.id")
    @Mapping(target = "targetNoteId", source = "targetNote.id")
    LinkReadDTO toReadDTO(WorldNotesLink entity);

    List<LinkReadDTO> toReadDTOs(List<WorldNotesLink> entities);
}
