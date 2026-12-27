package ch.Elodin.RealmQuill.slices.player.entity;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.List;

/** Fields of a free character sheet as JSON array (column player_character.sheet_fields). */
@Converter
public class SheetFieldsConverter implements AttributeConverter<List<SheetField>, String> {

    private static final ObjectMapper JSON = new ObjectMapper();
    private static final TypeReference<List<SheetField>> FIELDS = new TypeReference<>() {
    };

    @Override
    public String convertToDatabaseColumn(List<SheetField> fields) {
        if (fields == null || fields.isEmpty()) {
            return null;
        }
        try {
            return JSON.writeValueAsString(fields);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Felder des Charakterbogens nicht lesbar", e);
        }
    }

    @Override
    public List<SheetField> convertToEntityAttribute(String column) {
        if (column == null || column.isBlank()) {
            return List.of();
        }
        try {
            return List.copyOf(JSON.readValue(column, FIELDS));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Felder des Charakterbogens nicht lesbar", e);
        }
    }
}
