package ch.Elodin.RealmQuill.slices.npc.usecase.model.request;

import ch.Elodin.RealmQuill.slices.npc.entity.EnumSymbol;

/** Free values of the NPC page: age, symbol, clan (null: without clan) and role in the clan. */
public record NpcBasicsRequest(Integer age, EnumSymbol symbol, Integer clanId, String clanPosition) {
}
