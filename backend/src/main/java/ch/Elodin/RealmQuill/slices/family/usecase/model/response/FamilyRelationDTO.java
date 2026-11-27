package ch.Elodin.RealmQuill.slices.family.usecase.model.response;

public record FamilyRelationDTO(
        int relatedNpcId,
        String relatedNpcName,
        String relationType,
        String pictureUrl
) {
}
