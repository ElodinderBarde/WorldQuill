package ch.Elodin.RealmQuill.slices.map.usecase.model;

import java.util.Map;

/** Autosave: the version that the client last read and the whole new document. */
public record SaveDocumentRequest(long version, Map<String, Object> document) {
}
