package ch.Elodin.RealmQuill.slices.generator.usecase.model.request;

import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;

/** Relative to save. relationType: what the relative is for the source NPC (RelationType name). */
public record RelativeDraftDTO(String relationType, NpcWriteDTO npc) {
}
