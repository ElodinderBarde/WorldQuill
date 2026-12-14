package ch.Elodin.RealmQuill.slices.backup.adapter.json;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

import java.util.Optional;

/**
 * Faction keys in the conditions of a settlement rule (settlement_rule.conditions, list of { field, value }): the
 * value of the field FACTION is the id of a faction as text. Other fields hold names (place kind, map type).
 * A faction that is not in the backup keeps its value: the condition then fits no place.
 */
public class RuleConditionKeys extends JsonTextRewriter {

    private static final String FACTION_FIELD = "FACTION";

    private final String factionTable;

    public RuleConditionKeys(ObjectMapper json, String factionTable) {
        super(json);
        this.factionTable = factionTable;
    }

    @Override
    protected void rewriteTree(JsonNode tree, KeyLookup keys) {
        tree.forEach(condition -> {
            if (condition instanceof ObjectNode object && FACTION_FIELD.equals(object.path("field").asText())) {
                oldKey(object.path("value").asText()).flatMap(oldKey -> keys.newKey(factionTable, oldKey))
                        .ifPresent(newKey -> object.put("value", String.valueOf(newKey)));
            }
        });
    }

    private static Optional<Long> oldKey(String value) {
        try {
            return Optional.of(Long.parseLong(value.strip()));
        } catch (NumberFormatException e) {
            return Optional.empty();
        }
    }
}
