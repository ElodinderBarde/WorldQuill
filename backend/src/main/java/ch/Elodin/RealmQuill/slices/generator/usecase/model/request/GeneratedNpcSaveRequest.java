package ch.Elodin.RealmQuill.slices.generator.usecase.model.request;

import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;

import java.util.List;

/** Body of POST /api/npc-generator/npcs: the confirmed NPC and its confirmed relatives (may be empty). */
public record GeneratedNpcSaveRequest(NpcWriteDTO npc, List<RelativeDraftDTO> family) {

    public GeneratedNpcSaveRequest {
        family = family == null ? List.of() : List.copyOf(family);
    }
}
