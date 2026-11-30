package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

import java.util.List;

/** Quests of a line in the new order. */
public record QuestLineRequest(List<Integer> questIds) {
}
