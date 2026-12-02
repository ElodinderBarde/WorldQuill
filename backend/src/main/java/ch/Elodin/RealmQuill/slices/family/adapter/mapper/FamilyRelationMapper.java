package ch.Elodin.RealmQuill.slices.family.adapter.mapper;

import ch.Elodin.RealmQuill.slices.family.entity.FamilyRelation;
import ch.Elodin.RealmQuill.slices.family.usecase.model.response.FamilyRelationDTO;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class FamilyRelationMapper {

    private static final String UNKNOWN_NAME_PART = "?";

    public FamilyRelationDTO toDTO(FamilyRelation relation) {
        final Npc relative = relation.getRelatedNpc();
        final String firstname = relative.getFirstname() != null ? relative.getFirstname().getFirstname() : UNKNOWN_NAME_PART;
        final String lastname = relative.getLastname() != null ? relative.getLastname().getLastname() : UNKNOWN_NAME_PART;
        return new FamilyRelationDTO(
                relative.getNpc_ID(),
                firstname + " " + lastname,
                relation.getRelationType().name(),
                relative.getPicture() != null ? relative.getPicture().getPicture() : null,
                relative.getNpc_age());
    }

    public List<FamilyRelationDTO> toDTOs(List<FamilyRelation> relations) {
        return relations.stream().map(this::toDTO).toList();
    }
}
