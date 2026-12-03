package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

import ch.Elodin.RealmQuill.slices.world.entity.FactionMemberRole;

/**
 * @param npcId only when adding; a change keeps the NPC
 * @param title free text ("Hohepriester"); empty = none
 */
public record FactionMemberRequest(Integer npcId, FactionMemberRole role, String title) {
}
