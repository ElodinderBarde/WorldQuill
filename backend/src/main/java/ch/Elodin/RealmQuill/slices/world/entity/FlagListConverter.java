package ch.Elodin.RealmQuill.slices.world.entity;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.List;

/** List of keys as JSON array of strings: flags of a filter group (map_filter_group.flags), hidden keys of a map (map_view_state). */
@Converter
public class FlagListConverter implements AttributeConverter<List<String>, String> {

    private static final ObjectMapper JSON = new ObjectMapper();
    private static final TypeReference<List<String>> FLAGS = new TypeReference<>() {
    };

    @Override
    public String convertToDatabaseColumn(List<String> flags) {
        try {
            return JSON.writeValueAsString(flags == null ? List.of() : flags);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Liste von Schluesseln nicht lesbar", e);
        }
    }

    @Override
    public List<String> convertToEntityAttribute(String column) {
        if (column == null || column.isBlank()) {
            return List.of();
        }
        try {
            return List.copyOf(JSON.readValue(column, FLAGS));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Liste von Schluesseln nicht lesbar", e);
        }
    }
}
