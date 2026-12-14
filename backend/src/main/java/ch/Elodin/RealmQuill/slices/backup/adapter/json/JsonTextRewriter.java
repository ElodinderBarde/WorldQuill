package ch.Elodin.RealmQuill.slices.backup.adapter.json;

import ch.Elodin.RealmQuill.slices.backup.usecase.model.JsonKeyRewriter;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Base of the rewriters of JSON text: parses the text, lets the subclass change the tree, writes the text again.
 * A value that is no JSON text (null, a number) stays as it is.
 */
abstract class JsonTextRewriter implements JsonKeyRewriter {

    private final ObjectMapper json;

    JsonTextRewriter(ObjectMapper json) {
        this.json = json;
    }

    @Override
    public final Object rewrite(Object value, KeyLookup keys) {
        if (!(value instanceof String text)) {
            return value;
        }
        try {
            final JsonNode tree = json.readTree(text);
            rewriteTree(tree, keys);
            return json.writeValueAsString(tree);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Die Sicherung enthält ungültiges JSON.", e);
        }
    }

    /** Changes the keys inside the tree in place. */
    protected abstract void rewriteTree(JsonNode tree, KeyLookup keys);
}
