package ch.Elodin.RealmQuill.slices.backup.adapter.json;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

/**
 * Keys of map assets inside a map document (drawn_map.document): the asset of a stamp, the texture of a fill, the
 * tip of a brush stroke and the cliff segment of a cliff path, as frontend/src/slices/maps/usecase/mapDocument.js (usedAssetIds) reads them. An own asset
 * gets its new key; a system asset (shared row) and an unknown asset keep the key: the editor shows a placeholder
 * for an asset that the user cannot see.
 */
public class MapDocumentKeys extends JsonTextRewriter {

    private final String assetTable;

    public MapDocumentKeys(ObjectMapper json, String assetTable) {
        super(json);
        this.assetTable = assetTable;
    }

    @Override
    protected void rewriteTree(JsonNode tree, KeyLookup keys) {
        tree.path("layers").forEach(layer -> layer.path("elements").forEach(element -> {
            replaceKey(element, "assetId", keys);
            replaceKey(element.path("fill"), "textureAssetId", keys);
            replaceKey(element.path("brush"), "assetId", keys);
            replaceKey(element.path("style").path("cliff"), "assetId", keys);
        }));
    }

    private void replaceKey(JsonNode owner, String field, KeyLookup keys) {
        if (owner instanceof ObjectNode object && object.get(field) != null && object.get(field).isIntegralNumber()) {
            keys.newKey(assetTable, object.get(field).longValue())
                    .ifPresent(newKey -> object.put(field, ((Number) newKey).longValue()));
        }
    }
}
