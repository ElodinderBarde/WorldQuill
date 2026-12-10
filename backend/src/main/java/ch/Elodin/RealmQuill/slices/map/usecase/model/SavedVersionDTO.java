package ch.Elodin.RealmQuill.slices.map.usecase.model;

import java.time.Instant;

/** Answer of the autosave. */
public record SavedVersionDTO(long version, Instant updatedAt) {
}
