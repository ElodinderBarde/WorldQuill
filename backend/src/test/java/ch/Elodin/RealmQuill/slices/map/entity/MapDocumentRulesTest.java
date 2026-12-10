package ch.Elodin.RealmQuill.slices.map.entity;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class MapDocumentRulesTest {

    private static final long LIMIT = 1_000;

    @Test
    void acceptsCurrentSchema() {
        assertThatCode(() -> MapDocumentRules.requireValid(Map.of("schemaVersion", 1, "layers", List.of()), LIMIT))
                .doesNotThrowAnyException();
    }

    @Test
    void refusesMissingOrFutureSchemaVersion() {
        assertThatThrownBy(() -> MapDocumentRules.requireValid(Map.of("layers", List.of()), LIMIT))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> MapDocumentRules.requireValid(Map.of("schemaVersion", 2, "layers", List.of()), LIMIT))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void refusesMissingLayers() {
        assertThatThrownBy(() -> MapDocumentRules.requireValid(Map.of("schemaVersion", 1), LIMIT))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void refusesTooLargeDocument() {
        final Map<String, Object> document = Map.of("schemaVersion", 1, "layers", List.of("x".repeat((int) LIMIT)));

        assertThatThrownBy(() -> MapDocumentRules.requireValid(document, LIMIT)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void estimatesTheJsonSizeRoughly() {
        // {"a":"bc"} has 10 characters.
        assertThat(MapDocumentRules.estimatedSize(Map.of("a", "bc"))).isBetween(8L, 14L);
    }
}
