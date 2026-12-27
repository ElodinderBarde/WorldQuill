package ch.Elodin.RealmQuill.slices.player.entity;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Map;
import java.util.TreeMap;

/** Coins of the own units of a world as JSON object (column custom_coins of player_character and party). */
@Converter
public class CoinCountsConverter implements AttributeConverter<Map<String, Integer>, String> {

    private static final ObjectMapper JSON = new ObjectMapper();
    private static final TypeReference<Map<String, Integer>> COUNTS = new TypeReference<>() {
    };

    @Override
    public String convertToDatabaseColumn(Map<String, Integer> coins) {
        if (coins == null || coins.isEmpty()) {
            return null;
        }
        try {
            // TreeMap: the same coins give the same text, so Hibernate sees no change where there is none.
            return JSON.writeValueAsString(new TreeMap<>(coins));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Muenzen nicht lesbar", e);
        }
    }

    @Override
    public Map<String, Integer> convertToEntityAttribute(String column) {
        if (column == null || column.isBlank()) {
            return Map.of();
        }
        try {
            return Map.copyOf(JSON.readValue(column, COUNTS));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Muenzen nicht lesbar", e);
        }
    }
}
