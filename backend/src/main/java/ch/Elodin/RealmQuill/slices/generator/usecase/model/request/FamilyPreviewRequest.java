package ch.Elodin.RealmQuill.slices.generator.usecase.model.request;

import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;

/** Body of POST /api/npc-generator/family-previews: draft of the source NPC and number of relatives. */
public record FamilyPreviewRequest(NpcWriteDTO source, int memberCount) {
}
