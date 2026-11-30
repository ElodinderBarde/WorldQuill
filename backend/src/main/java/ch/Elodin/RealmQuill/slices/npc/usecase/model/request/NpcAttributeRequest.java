package ch.Elodin.RealmQuill.slices.npc.usecase.model.request;

/** New value of one lookup attribute of an NPC; null clears an optional attribute. */
public record NpcAttributeRequest(Integer valueId) {
}
