package ch.Elodin.RealmQuill.slices.generator.usecase.model.request;

import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.ClassGeneration;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;

/**
 * Body of POST /api/npc-generator/family-previews: draft of the source NPC, number of relatives,
 * and the class of the relatives (null: RANDOM, the behaviour before the option).
 */
public record FamilyPreviewRequest(NpcWriteDTO source, int memberCount, ClassGeneration relativeClasses) {
}
