package ch.Elodin.RealmQuill.slices.backup.usecase.model;

import java.util.Optional;

/**
 * Rewrites the keys inside the value of one JSON column at the import (keys of map assets in a map document,
 * faction ids in the conditions of a settlement rule). The value is the JSON text of the archive.
 */
public interface JsonKeyRewriter {

    /** @return the JSON text with the new keys; a key without new key keeps its value */
    Object rewrite(Object value, KeyLookup keys);

    /** New key of an imported row, or the old key of a shared row; empty when the row is neither. */
    @FunctionalInterface
    interface KeyLookup {
        Optional<Object> newKey(String table, Object oldKey);
    }
}
