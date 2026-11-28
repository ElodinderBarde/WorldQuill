package ch.Elodin.RealmQuill.slices.generator.usecase.model.response;

import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcReadDTO;

/**
 * Generated, not yet saved NPC.
 * npc: display texts; draft: ids for saving or for fixing values; portraitPrompt: input for the image AI.
 */
public record GeneratedNpcDTO(NpcReadDTO npc, NpcWriteDTO draft, String portraitPrompt) {
}
