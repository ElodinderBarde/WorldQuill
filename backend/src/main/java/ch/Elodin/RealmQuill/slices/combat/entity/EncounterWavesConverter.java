package ch.Elodin.RealmQuill.slices.combat.entity;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.List;

/** Waves of an encounter as JSON array (column encounter.waves). */
@Converter
public class EncounterWavesConverter implements AttributeConverter<List<EncounterWave>, String> {

    private static final ObjectMapper JSON = new ObjectMapper();
    private static final TypeReference<List<EncounterWave>> WAVES = new TypeReference<>() {
    };

    @Override
    public String convertToDatabaseColumn(List<EncounterWave> waves) {
        try {
            return JSON.writeValueAsString(waves == null ? List.of() : waves);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Wellen der Begegnung nicht lesbar", e);
        }
    }

    @Override
    public List<EncounterWave> convertToEntityAttribute(String column) {
        if (column == null || column.isBlank()) {
            return List.of();
        }
        try {
            return List.copyOf(JSON.readValue(column, WAVES));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Wellen der Begegnung nicht lesbar", e);
        }
    }
}
