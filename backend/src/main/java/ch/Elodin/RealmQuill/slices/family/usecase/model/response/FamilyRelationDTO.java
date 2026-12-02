package ch.Elodin.RealmQuill.slices.family.usecase.model.response;

public record FamilyRelationDTO(
        int relatedNpcId,
        String relatedNpcName,
        String relationType,
        String pictureUrl,
        // Shown in the family tree of the NPC page; null when the age is unknown.
        Integer age
) {
}
