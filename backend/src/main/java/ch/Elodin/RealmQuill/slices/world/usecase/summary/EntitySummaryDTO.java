package ch.Elodin.RealmQuill.slices.world.usecase.summary;

import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import java.util.List;

/** Summary of an entry: the changeable facts that stand above its note. */
public record EntitySummaryDTO(WorldNodeType type, int id, List<SummaryField> fields) {
}
