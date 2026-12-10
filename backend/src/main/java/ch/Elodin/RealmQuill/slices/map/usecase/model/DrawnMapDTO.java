package ch.Elodin.RealmQuill.slices.map.usecase.model;

import java.util.Map;

/** A map with its document. version: send it back with the next save (optimistic locking). */
public record DrawnMapDTO(DrawnMapSummaryDTO summary, long version, Map<String, Object> document) {
}
