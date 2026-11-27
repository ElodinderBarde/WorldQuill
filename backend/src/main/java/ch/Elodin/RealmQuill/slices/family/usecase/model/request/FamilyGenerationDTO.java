package ch.Elodin.RealmQuill.slices.family.usecase.model.request;

/** Request body of POST /api/family-trees/{npcId}: number of family members to generate. */
public record FamilyGenerationDTO(int count) {
}
