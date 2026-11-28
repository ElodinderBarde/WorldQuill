package ch.Elodin.RealmQuill.slices.generator.usecase.model.response;

import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcReadDTO;

/** Generated, not yet saved relative. relationType: what the relative is for the source NPC. */
public record GeneratedRelativeDTO(String relationType, NpcReadDTO npc, NpcWriteDTO draft) {
}
