package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import java.util.List;

/** New generated name. excludedNames: names that the user sees already (not yet saved). */
public record NameRequest(Long worldId, long shopTypeId, List<String> excludedNames) {
}
