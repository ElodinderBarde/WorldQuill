package ch.Elodin.RealmQuill.slices.world.entity;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.List;

/** Corners of a zone as JSON array (column map_zone.points). */
@Converter
public class ZonePointsConverter implements AttributeConverter<List<ZonePoint>, String> {

    private static final ObjectMapper JSON = new ObjectMapper();
    private static final TypeReference<List<ZonePoint>> POINTS = new TypeReference<>() {
    };

    @Override
    public String convertToDatabaseColumn(List<ZonePoint> points) {
        try {
            return JSON.writeValueAsString(points == null ? List.of() : points);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Punkte des Gebiets nicht lesbar", e);
        }
    }

    @Override
    public List<ZonePoint> convertToEntityAttribute(String column) {
        if (column == null || column.isBlank()) {
            return List.of();
        }
        try {
            return List.copyOf(JSON.readValue(column, POINTS));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Punkte des Gebiets nicht lesbar", e);
        }
    }
}
