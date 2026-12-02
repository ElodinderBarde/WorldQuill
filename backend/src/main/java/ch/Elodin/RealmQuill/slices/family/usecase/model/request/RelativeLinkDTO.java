package ch.Elodin.RealmQuill.slices.family.usecase.model.request;

import ch.Elodin.RealmQuill.slices.family.entity.RelationType;

/**
 * Request body of POST /api/family-trees/{npcId}/relatives:
 * the NPC relativeId has the role relationType for the NPC npcId (example: SIBLING = "is sister of").
 */
public record RelativeLinkDTO(int relativeId, RelationType relationType) {
}
