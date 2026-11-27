package ch.Elodin.RealmQuill.slices.notes.adapter.mapper;

import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesCategory;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.CategoryReadDTO;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface WorldNotesCategoryMapper {

    CategoryReadDTO toReadDTO(WorldNotesCategory entity);

    List<CategoryReadDTO> toReadDTOs(List<WorldNotesCategory> entities);
}
