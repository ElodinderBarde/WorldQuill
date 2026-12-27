package ch.Elodin.RealmQuill.slices.world.entity;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.List;

/** Units of an own currency as JSON array (column campaign.currency_units). */
@Converter
public class CurrencyUnitsConverter implements AttributeConverter<List<CurrencyUnit>, String> {

    private static final ObjectMapper JSON = new ObjectMapper();
    private static final TypeReference<List<CurrencyUnit>> UNITS = new TypeReference<>() {
    };

    @Override
    public String convertToDatabaseColumn(List<CurrencyUnit> units) {
        if (units == null || units.isEmpty()) {
            return null;
        }
        try {
            return JSON.writeValueAsString(units);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Währungseinheiten nicht lesbar", e);
        }
    }

    @Override
    public List<CurrencyUnit> convertToEntityAttribute(String column) {
        if (column == null || column.isBlank()) {
            return List.of();
        }
        try {
            return List.copyOf(JSON.readValue(column, UNITS));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Währungseinheiten nicht lesbar", e);
        }
    }
}
